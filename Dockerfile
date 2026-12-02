# Programming Logic Trainer - persistent single-node backend for Railway.
#
# Vercel serves the static SPA; this image runs the Express API, SQLite and the
# real Java/Python/C/C++ toolchains. The database lives on a Railway volume at
# /data and must not be baked into the image.

FROM eclipse-temurin:21-jdk-jammy

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates \
      curl \
      util-linux \
      python3 \
      python3-venv \
      python3-pip \
      gcc \
      g++ \
      clangd \
    && curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

# Learner programs run as this unprivileged identity. The API keeps root only so
# it can drop to this user for every compile/run; the database and secrets stay
# readable by root alone. One shared runner UID is a temporary containment step,
# not a complete per-run sandbox.
RUN groupadd -g 10002 plt-runner \
    && useradd -u 10002 -g 10002 -M -s /usr/sbin/nologin plt-runner \
    && mkdir -p /run/plt-exec \
    && chown root:root /run/plt-exec \
    && chmod 711 /run/plt-exec

# Learner code has no legitimate need for setuid helpers. Remove the setuid /
# setgid bits as defence in depth; setpriv also sets no_new_privs at exec time.
RUN find / -xdev -perm /6000 -type f -exec chmod a-s {} + || true

# Python completion and execution use this venv; jedi is required by the
# language service.
RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir jedi==0.20.0

ENV NODE_ENV=production \
    PLT_BIND_HOST=0.0.0.0 \
    PLT_DATA_DIR=/data \
    PLT_TRUST_PROXY=1 \
    PLT_RUN_UID=10002 \
    PLT_RUN_GID=10002 \
    PLT_EXEC_DIR=/run/plt-exec \
    PRLIMIT_PATH=/usr/bin/prlimit \
    SETPRIV_PATH=/usr/bin/setpriv \
    PYTHON_PATH=/opt/venv/bin/python \
    CLANGD_PATH=/usr/bin/clangd \
    JAVA_PATH=java \
    JAVAC_PATH=javac

WORKDIR /app

# Install production dependencies first so source edits do not invalidate the
# npm layer.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Runtime source and content. data/app.db is deliberately absent: it is restored
# from the Railway volume, not from the image.
COPY backend ./backend
COPY frontend ./frontend
COPY data/bank ./data/bank
COPY data/quiz ./data/quiz
COPY data/solution-variants.json ./data/solution-variants.json

# Staging-only validator. Keeping it in the image lets the deployment gate test
# the exact artifact that will run in production (see docs/STAGING_VALIDATION.md).
COPY scripts/validate-execution-sandbox.js ./scripts/validate-execution-sandbox.js

# Public artifacts served by explicit routes: the signed Android release APK,
# the technical report PDF, and the delivery QR images. Debug/AAB artifacts are
# excluded from the build context to keep uploads small.
COPY dist/android/app-public-release.apk ./dist/android/app-public-release.apk
COPY dist/docs ./dist/docs
COPY dist/qr ./dist/qr

# The database volume is read/written by the root API process only. Creating it
# here keeps the default permissions tight even before db.js applies its chmod.
RUN mkdir -p /data && chmod 700 /data

EXPOSE 3000

CMD ["node", "backend/src/start.js"]

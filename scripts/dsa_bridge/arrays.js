'use strict';
/** Original DSA-bridge questions: arrays / lists. */

const problems = [
  {
    slug: 'non-zero-product',
    title: 'Product Without the Zeros',
    level: 1,
    objective: 'Traverse an array, skip neutral values and keep a running product.',
    concept: 'A running product ignores zeroes because a single zero would erase every other factor.',
    statement: 'Read n integers. Print the product of every value that is not zero. If every value is zero, print 0 instead.',
    inputFormat: 'Line 1: n. Line 2: n integers separated by spaces.',
    outputFormat: 'One line: Product: <value>',
    constraints: '1 <= n <= 8; each value is between -9 and 9.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'read n and n values, then multiply only the non-zero values',
    examples: [
      { input: '5\n2 0 3 -1 4', output: 'Product: -24', explanation: 'Skip 0; 2 * 3 * -1 * 4 = -24.' },
    ],
    tests: [
      { input: '3\n0 0 0', output: 'Product: 0', hidden: false },
      { input: '4\n1 2 3 4', output: 'Product: 24', hidden: false },
      { input: '6\n-2 0 5 1 0 3', output: 'Product: -30', hidden: true },
      { input: '1\n7', output: 'Product: 7', hidden: true },
    ],
    hints: [
      'Start the product at 1 and use a flag to remember whether any non-zero value was seen.',
      'Zero is neutral for addition but destructive for multiplication, so it must be skipped.',
    ],
    explanation: 'A single pass is enough. The flag is necessary because an all-zero array should report 0, not the empty-product value 1.',
    hindi: 'Product ko 1 se shuru karo, zero skip karo, aur all-zero case ke liye flag rakho.',
    tags: ['arrays', 'traversal', 'product', 'edge-cases'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static long nonZeroProduct(int[] a) {
        long product = 1;
        boolean any = false;
        for (int value : a) {
            if (value != 0) {
                product *= value;
                any = true;
            }
        }
        return any ? product : 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        System.out.println("Product: " + nonZeroProduct(a));
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
a = list(map(int, input().split()))
product = 1
any_value = False
for value in a:
    if value != 0:
        product *= value
        any_value = True
print(f"Product: {product if any_value else 0}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    long long product = 1;
    int any = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int value;
        scanf("%d", &value);
        if (value != 0) {
            product *= value;
            any = 1;
        }
    }
    if (!any) product = 0;
    printf("Product: %lld\n", product);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    long long product = 1;
    bool any = false;
    for (int i = 0; i < n; ++i) {
        int value;
        cin >> value;
        if (value != 0) {
            product *= value;
            any = true;
        }
    }
    if (!any) product = 0;
    cout << "Product: " << product << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'peaks-valleys',
    title: 'Count the Peaks and Valleys',
    level: 2,
    objective: 'Compare each interior element with both neighbours.',
    concept: 'A peak is greater than both neighbours; a valley is smaller than both.',
    statement: 'Read n integers. A strict peak is an interior value greater than both neighbours. A strict valley is an interior value smaller than both neighbours. Print the number of peaks and the number of valleys.',
    inputFormat: 'Line 1: n (at least 3). Line 2: n integers.',
    outputFormat: 'Two lines: Peaks: <count> and Valleys: <count>',
    constraints: '3 <= n <= 100; values between -1000 and 1000. Equal neighbours never form a peak or valley.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'scan indices 1 to n-2 and compare with both neighbours',
    examples: [
      { input: '6\n1 3 2 0 4 1', output: 'Peaks: 2\nValleys: 1', explanation: '3 and 4 are peaks; 0 is the only valley.' },
    ],
    tests: [
      { input: '3\n1 2 1', output: 'Peaks: 1\nValleys: 0', hidden: false },
      { input: '3\n2 1 2', output: 'Peaks: 0\nValleys: 1', hidden: false },
      { input: '7\n3 1 4 0 5 2 6', output: 'Peaks: 2\nValleys: 3', hidden: true },
    ],
    hints: [
      'The first and last elements cannot be peaks or valleys because they have only one neighbour.',
      'Use strict comparisons so an equal neighbour cancels the pattern.',
    ],
    explanation: 'Only interior positions matter. The loop runs from index 1 to n-2 and updates two independent counters.',
    hindi: 'Sirf interior elements check honge; equal neighbour hone par peak ya valley nahi banega.',
    tags: ['arrays', 'neighbours', 'counting'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    static int[] peaksAndValleys(int[] a) {
        int peaks = 0, valleys = 0;
        for (int i = 1; i < a.length - 1; i++) {
            if (a[i] > a[i - 1] && a[i] > a[i + 1]) peaks++;
            if (a[i] < a[i - 1] && a[i] < a[i + 1]) valleys++;
        }
        return new int[] { peaks, valleys };
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] result = peaksAndValleys(a);
        System.out.println("Peaks: " + result[0]);
        System.out.println("Valleys: " + result[1]);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
a = list(map(int, input().split()))
peaks = 0
valleys = 0
for i in range(1, n - 1):
    if a[i] > a[i - 1] and a[i] > a[i + 1]:
        peaks += 1
    if a[i] < a[i - 1] and a[i] < a[i + 1]:
        valleys += 1
print(f"Peaks: {peaks}")
print(f"Valleys: {valleys}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    int peaks = 0, valleys = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 1; i < n - 1; i++) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) peaks++;
        if (a[i] < a[i - 1] && a[i] < a[i + 1]) valleys++;
    }
    printf("Peaks: %d\n", peaks);
    printf("Valleys: %d\n", valleys);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int peaks = 0, valleys = 0;
    for (int i = 1; i < n - 1; ++i) {
        if (a[i] > a[i - 1] && a[i] > a[i + 1]) peaks++;
        if (a[i] < a[i - 1] && a[i] < a[i + 1]) valleys++;
    }
    cout << "Peaks: " << peaks << endl;
    cout << "Valleys: " << valleys << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'range-sum-queries',
    title: 'Range Sum Desk',
    level: 2,
    objective: 'Answer many inclusive range-sum queries in constant time.',
    concept: 'A prefix-sum array turns each range sum into one subtraction.',
    statement: 'Read an array of n integers, then q queries. Each query gives a 1-based left and right index. Print the sum of that inclusive range on its own line.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: q. Next q lines: l r.',
    outputFormat: 'q lines, each containing one range sum.',
    constraints: '1 <= n, q <= 100; values between -1000 and 1000; 1 <= l <= r <= n.',
    complexity: 'O(n + q) time, O(n) extra space.',
    starter: 'build prefix sums, then answer each query with prefix[r] - prefix[l-1]',
    examples: [
      { input: '5\n2 4 1 7 3\n3\n1 3\n2 5\n4 4', output: '7\n15\n7', explanation: '2+4+1=7, 4+1+7+3=15, and the single value 7.' },
    ],
    tests: [
      { input: '4\n-1 2 -3 4\n2\n1 4\n2 3', output: '2\n-1', hidden: false },
      { input: '1\n9\n1\n1 1', output: '9', hidden: false },
      { input: '6\n1 1 1 1 1 1\n3\n1 6\n2 2\n4 5', output: '6\n1\n2', hidden: true },
    ],
    hints: [
      'Use prefix[0] = 0 and prefix[i] = prefix[i-1] + a[i-1].',
      'For 1-based l..r, the answer is prefix[r] - prefix[l-1].',
    ],
    explanation: 'Prefix sums avoid rescanning the array for every query. Long values are used so negative inputs cannot overflow the running total.',
    hindi: 'Prefix sum banao: prefix[r] - prefix[l-1] se har query O(1) me answer hogi.',
    tags: ['arrays', 'prefix-sum', 'queries'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] prefix = new long[n + 1];
        for (int i = 1; i <= n; i++) prefix[i] = prefix[i - 1] + sc.nextLong();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            int left = sc.nextInt();
            int right = sc.nextInt();
            System.out.println(prefix[right] - prefix[left - 1]);
        }
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
a = list(map(int, input().split()))
prefix = [0] * (n + 1)
for i in range(1, n + 1):
    prefix[i] = prefix[i - 1] + a[i - 1]
q = int(input())
for _ in range(q):
    left, right = map(int, input().split())
    print(prefix[right] - prefix[left - 1])`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, q;
    long long prefix[101];
    prefix[0] = 0;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        long long value;
        scanf("%lld", &value);
        prefix[i] = prefix[i - 1] + value;
    }
    scanf("%d", &q);
    for (int i = 0; i < q; i++) {
        int left, right;
        scanf("%d %d", &left, &right);
        printf("%lld\n", prefix[right] - prefix[left - 1]);
    }
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> prefix(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        long long value;
        cin >> value;
        prefix[i] = prefix[i - 1] + value;
    }
    int q;
    cin >> q;
    while (q--) {
        int left, right;
        cin >> left >> right;
        cout << prefix[right] - prefix[left - 1] << endl;
    }
    return 0;
}`,
    },
  },
  {
    slug: 'kth-smallest',
    title: 'Kth Smallest Value',
    level: 2,
    objective: 'Order an array and select a position without guessing.',
    concept: 'Sorting makes order statistics direct: the kth smallest value sits at index k-1.',
    statement: 'Read n integers and an integer k. Print the kth smallest value. Duplicates count as separate positions.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: k.',
    outputFormat: 'One line: Kth: <value>',
    constraints: '1 <= n <= 100; 1 <= k <= n; values between -1000 and 1000.',
    complexity: 'O(n log n) time with a comparison sort, O(1) extra space beyond the array.',
    starter: 'sort a copy of the array, then print the element at index k-1',
    examples: [
      { input: '6\n7 2 9 2 5 1\n3', output: 'Kth: 2', explanation: 'Sorted: 1 2 2 5 7 9. The third value is 2.' },
    ],
    tests: [
      { input: '5\n4 4 4 4 4\n2', output: 'Kth: 4', hidden: false },
      { input: '3\n-1 5 0\n1', output: 'Kth: -1', hidden: false },
      { input: '4\n10 7 8 6\n4', output: 'Kth: 10', hidden: true },
    ],
    hints: [
      'Do not remove duplicates; each occurrence occupies its own sorted position.',
      'After sorting, the required index is k-1 because arrays are zero-based.',
    ],
    explanation: 'Sorting is the simplest reliable selection strategy for this input size. A heap or quick-select would be faster for very large arrays.',
    hindi: 'Sort karke k-1 index print karo; duplicates ko alag positions hi rehne do.',
    tags: ['arrays', 'sorting', 'selection'],
    sol: {
      java: String.raw`import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int k = sc.nextInt();
        Arrays.sort(a);
        System.out.println("Kth: " + a[k - 1]);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
a = sorted(map(int, input().split()))
k = int(input())
print(f"Kth: {a[k - 1]}")`,
      c: String.raw`#include <stdio.h>
#include <stdlib.h>

int cmp(const void *x, const void *y) {
    int a = *(const int *)x;
    int b = *(const int *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, a[100], k;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &k);
    qsort(a, (size_t)n, sizeof(int), cmp);
    printf("Kth: %d\n", a[k - 1]);
    return 0;
}`,
      cpp: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int k;
    cin >> k;
    sort(a.begin(), a.end());
    cout << "Kth: " << a[k - 1] << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'mode-smallest-tie',
    title: 'Mode With a Tie-Break',
    level: 2,
    objective: 'Count frequencies and choose the smallest value on a tie.',
    concept: 'A frequency table turns a mode search into a maximum scan with a deterministic tie-break.',
    statement: 'Read n integers. Print the value that appears most often. If several values share the highest frequency, print the smallest of them.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: Mode: <value>',
    constraints: '1 <= n <= 100; values between 0 and 1000.',
    complexity: 'O(n + 1001) time, O(1001) extra space.',
    starter: 'count each value in a frequency table, then scan values in increasing order',
    examples: [
      { input: '8\n4 1 2 2 4 4 1 2', output: 'Mode: 2', explanation: '2 and 4 both appear 3 times; the smaller value wins.' },
    ],
    tests: [
      { input: '5\n7 7 7 1 1', output: 'Mode: 7', hidden: false },
      { input: '6\n3 1 3 1 2 2', output: 'Mode: 1', hidden: false },
      { input: '1\n9', output: 'Mode: 9', hidden: true },
    ],
    hints: [
      'Scan candidate values from smallest to largest and replace the answer only on a strictly larger count.',
      'That strict comparison naturally keeps the smallest value when counts tie.',
    ],
    explanation: 'Because the value range is small, a fixed frequency array is simpler and faster than a hash map. Scanning upward implements the tie-break without extra sorting.',
    hindi: 'Frequency table banao; chhote value se scan karo aur sirf strictly zyada count par mode badlo.',
    tags: ['arrays', 'frequency', 'mode', 'tie-break'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] counts = new int[1001];
        for (int i = 0; i < n; i++) counts[sc.nextInt()]++;
        int mode = 0;
        int best = -1;
        for (int value = 0; value <= 1000; value++) {
            if (counts[value] > best) {
                best = counts[value];
                mode = value;
            }
        }
        System.out.println("Mode: " + mode);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = list(map(int, input().split()))
counts = [0] * 1001
for value in values:
    counts[value] += 1
mode = 0
best = -1
for value in range(1001):
    if counts[value] > best:
        best = counts[value]
        mode = value
print(f"Mode: {mode}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, counts[1001] = {0};
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int value;
        scanf("%d", &value);
        counts[value]++;
    }
    int mode = 0, best = -1;
    for (int value = 0; value <= 1000; value++) {
        if (counts[value] > best) {
            best = counts[value];
            mode = value;
        }
    }
    printf("Mode: %d\n", mode);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> counts(1001, 0);
    for (int i = 0; i < n; ++i) {
        int value;
        cin >> value;
        counts[value]++;
    }
    int mode = 0, best = -1;
    for (int value = 0; value <= 1000; ++value) {
        if (counts[value] > best) {
            best = counts[value];
            mode = value;
        }
    }
    cout << "Mode: " << mode << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'max-later-difference',
    title: 'Best Later Difference',
    level: 3,
    objective: 'Track the smallest earlier value while scanning once.',
    concept: 'The best pair ending today uses the minimum value seen before today.',
    statement: 'Read n integers. Find the largest value of a[j] - a[i] where i < j. If no pair gives a positive difference, print 0.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: Max gain: <value>',
    constraints: '2 <= n <= 100; values between -1000 and 1000.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'keep the minimum value seen so far and update the best difference',
    examples: [
      { input: '6\n7 1 5 3 6 4', output: 'Max gain: 5', explanation: 'Buy at 1 and sell at 6 for a gain of 5.' },
    ],
    tests: [
      { input: '2\n1 5', output: 'Max gain: 4', hidden: false },
      { input: '5\n9 7 4 2 1', output: 'Max gain: 0', hidden: false },
      { input: '5\n-2 0 -1 4 2', output: 'Max gain: 6', hidden: true },
    ],
    hints: [
      'You do not need every pair; only the smallest value before the current position matters.',
      'Initialize the answer to 0 so a falling sequence reports no gain.',
    ],
    explanation: 'This is the one-pass maximum-subarray-difference pattern. Each element is considered once as a seller, using the best earlier buying price.',
    hindi: 'Ek minimum-so-far rakho; har value ko seller maan kar difference update karo.',
    tags: ['arrays', 'one-pass', 'greedy', 'difference'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long minSoFar = sc.nextLong();
        long best = 0;
        for (int i = 1; i < n; i++) {
            long value = sc.nextLong();
            if (value - minSoFar > best) best = value - minSoFar;
            if (value < minSoFar) minSoFar = value;
        }
        System.out.println("Max gain: " + best);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = list(map(int, input().split()))
min_so_far = values[0]
best = 0
for value in values[1:]:
    best = max(best, value - min_so_far)
    min_so_far = min(min_so_far, value)
print(f"Max gain: {best}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n;
    long long min_so_far, value, best = 0;
    scanf("%d", &n);
    scanf("%lld", &min_so_far);
    for (int i = 1; i < n; i++) {
        scanf("%lld", &value);
        if (value - min_so_far > best) best = value - min_so_far;
        if (value < min_so_far) min_so_far = value;
    }
    printf("Max gain: %lld\n", best);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    long long minSoFar = a[0];
    long long best = 0;
    for (int i = 1; i < n; ++i) {
        best = max(best, a[i] - minSoFar);
        minSoFar = min(minSoFar, a[i]);
    }
    cout << "Max gain: " << best << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'first-duplicate',
    title: 'First Repeated Value',
    level: 3,
    objective: 'Use a seen-set to detect the earliest repeated value.',
    concept: 'A set answers "have I seen this before?" in expected O(1) time.',
    statement: 'Read n integers between 0 and 100. Scan from left to right and print the first value that has already appeared. If every value is unique, print None.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: First repeat: <value> or First repeat: None',
    constraints: '1 <= n <= 100; values between 0 and 100.',
    complexity: 'O(n) time, O(1) extra space because the value range is fixed.',
    starter: 'mark each value as seen; stop at the first value already marked',
    examples: [
      { input: '7\n4 1 2 1 4 2 3', output: 'First repeat: 1', explanation: '1 is the first value encountered twice.' },
    ],
    tests: [
      { input: '5\n1 2 3 4 5', output: 'First repeat: None', hidden: false },
      { input: '4\n9 9 1 1', output: 'First repeat: 9', hidden: false },
      { input: '6\n3 5 3 5 7 7', output: 'First repeat: 3', hidden: true },
    ],
    hints: [
      'The first repeat is decided by the second occurrence, not by the largest frequency.',
      'A boolean array of size 101 is enough for this value range.',
    ],
    explanation: 'Marking values as they are read gives the earliest repeat immediately. Continuing after a found repeat would risk reporting a later value.',
    hindi: 'Jaise hi koi value dobara mile, wahi first repeat hai; aage scan mat karo.',
    tags: ['arrays', 'hashing', 'duplicates'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        boolean[] seen = new boolean[101];
        String answer = "None";
        boolean found = false;
        for (int i = 0; i < n; i++) {
            int value = sc.nextInt();
            if (!found && seen[value]) {
                answer = String.valueOf(value);
                found = true;
            }
            seen[value] = true;
        }
        System.out.println("First repeat: " + answer);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = list(map(int, input().split()))
seen = [False] * 101
answer = "None"
for value in values:
    if seen[value]:
        answer = str(value)
        break
    seen[value] = True
print(f"First repeat: {answer}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, seen[101] = {0}, answer = -1;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int value;
        scanf("%d", &value);
        if (answer == -1 && seen[value]) answer = value;
        seen[value] = 1;
    }
    if (answer == -1) printf("First repeat: None\n");
    else printf("First repeat: %d\n", answer);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<bool> seen(101, false);
    int answer = -1;
    for (int i = 0; i < n; ++i) {
        int value;
        cin >> value;
        if (answer == -1 && seen[value]) answer = value;
        seen[value] = true;
    }
    if (answer == -1) cout << "First repeat: None" << endl;
    else cout << "First repeat: " << answer << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'longest-consecutive-streak',
    title: 'Longest Consecutive Streak',
    level: 3,
    objective: 'Order values, ignore duplicates and measure consecutive runs.',
    concept: 'After sorting, consecutive integers are adjacent; duplicates are skipped.',
    statement: 'Read n integers. Find the length of the longest set of consecutive integer values present in the array. Duplicates do not extend a streak.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: Longest streak: <length>',
    constraints: '1 <= n <= 100; values between 0 and 1000.',
    complexity: 'O(n log n) time with a comparison sort, O(1) extra space beyond the array.',
    starter: 'sort the values, skip duplicates and grow the run when the next value is previous + 1',
    examples: [
      { input: '6\n100 4 200 1 3 2', output: 'Longest streak: 4', explanation: '1, 2, 3, 4 form the longest consecutive streak.' },
    ],
    tests: [
      { input: '5\n1 1 1 1 1', output: 'Longest streak: 1', hidden: false },
      { input: '7\n9 1 4 7 3 2 8', output: 'Longest streak: 4', hidden: false },
      { input: '3\n10 20 30', output: 'Longest streak: 1', hidden: true },
    ],
    hints: [
      'Sorting is allowed here; the streak only depends on the set of values.',
      'If the next value equals the previous one, skip it without resetting the run.',
    ],
    explanation: 'A sorted scan makes the answer linear after sorting. Duplicates are neutral, while a gap larger than one resets the current streak.',
    hindi: 'Sort karke duplicate skip karo; previous + 1 mile to streak badhao, warna reset.',
    tags: ['arrays', 'sorting', 'consecutive', 'dedup'],
    sol: {
      java: String.raw`import java.util.Arrays;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        Arrays.sort(a);
        int best = 1;
        int current = 1;
        for (int i = 1; i < n; i++) {
            if (a[i] == a[i - 1]) continue;
            if (a[i] == a[i - 1] + 1) current++;
            else current = 1;
            if (current > best) best = current;
        }
        System.out.println("Longest streak: " + best);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = sorted(map(int, input().split()))
best = 1
current = 1
for i in range(1, n):
    if values[i] == values[i - 1]:
        continue
    if values[i] == values[i - 1] + 1:
        current += 1
    else:
        current = 1
    best = max(best, current)
print(f"Longest streak: {best}")`,
      c: String.raw`#include <stdio.h>
#include <stdlib.h>

int cmp(const void *x, const void *y) {
    int a = *(const int *)x;
    int b = *(const int *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, (size_t)n, sizeof(int), cmp);
    int best = 1, current = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] == a[i - 1]) continue;
        if (a[i] == a[i - 1] + 1) current++;
        else current = 1;
        if (current > best) best = current;
    }
    printf("Longest streak: %d\n", best);
    return 0;
}`,
      cpp: String.raw`#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    sort(a.begin(), a.end());
    int best = 1, current = 1;
    for (int i = 1; i < n; ++i) {
        if (a[i] == a[i - 1]) continue;
        if (a[i] == a[i - 1] + 1) current++;
        else current = 1;
        best = max(best, current);
    }
    cout << "Longest streak: " << best << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'pair-count-target',
    title: 'Pair Count for a Target',
    level: 3,
    objective: 'Count unordered pairs with a target sum using previous frequencies.',
    concept: 'For each value x, every earlier target-x completes one pair.',
    statement: 'Read n integers and a target. Count pairs i < j whose values add up to the target. Print the count.',
    inputFormat: 'Line 1: n. Line 2: n integers. Line 3: target.',
    outputFormat: 'One line: Pairs: <count>',
    constraints: '1 <= n <= 100; values and target between -1000 and 1000.',
    complexity: 'O(n) expected time with a hash map, O(n) extra space.',
    starter: 'keep a frequency map of earlier values and add the count of target - value',
    examples: [
      { input: '5\n1 2 3 4 3\n6', output: 'Pairs: 2', explanation: 'The pairs are 2+4 and 3+3.' },
    ],
    tests: [
      { input: '4\n1 1 1 1\n2', output: 'Pairs: 6', hidden: false },
      { input: '5\n-1 0 1 2 3\n2', output: 'Pairs: 2', hidden: false },
      { input: '3\n1 2 3\n10', output: 'Pairs: 0', hidden: true },
      { input: '6\n2 2 2 2 2 2\n4', output: 'Pairs: 15', hidden: true },
    ],
    hints: [
      'Add the frequency of target - value before inserting the current value, so a value never pairs with itself at the same index.',
      'Use 64-bit counts when every pair matches.',
    ],
    explanation: 'A single pass with a frequency map counts each unordered pair exactly once. This is the basic hashing pattern behind two-sum counting.',
    hindi: 'Current value se pehle kitne target-value aa chuke hain, unki frequency add karo.',
    tags: ['arrays', 'hashing', 'pairs', 'two-sum'],
    sol: {
      java: String.raw`import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int target = sc.nextInt();
        Map<Integer, Integer> seen = new HashMap<>();
        long pairs = 0;
        for (int value : a) {
            pairs += seen.getOrDefault(target - value, 0);
            seen.put(value, seen.getOrDefault(value, 0) + 1);
        }
        System.out.println("Pairs: " + pairs);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = list(map(int, input().split()))
target = int(input())
seen = {}
pairs = 0
for value in values:
    pairs += seen.get(target - value, 0)
    seen[value] = seen.get(value, 0) + 1
print(f"Pairs: {pairs}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100], target;
    long long pairs = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &target);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (a[i] + a[j] == target) pairs++;
        }
    }
    printf("Pairs: %lld\n", pairs);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int target;
    cin >> target;
    unordered_map<int, int> seen;
    long long pairs = 0;
    for (int value : a) {
        pairs += seen[target - value];
        seen[value]++;
    }
    cout << "Pairs: " << pairs << endl;
    return 0;
}`,
    },
  },
  {
    slug: 'longest-alternating',
    title: 'Longest Alternating Stretch',
    level: 3,
    objective: 'Track the direction of adjacent comparisons and reset on equals.',
    concept: 'An alternating stretch changes direction at every step; equal neighbours break it.',
    statement: 'Read n integers. Find the length of the longest contiguous stretch in which the comparisons alternate between rising and falling. Equal neighbours break the stretch.',
    inputFormat: 'Line 1: n. Line 2: n integers.',
    outputFormat: 'One line: Longest alternating: <length>',
    constraints: '2 <= n <= 100; values between -1000 and 1000.',
    complexity: 'O(n) time, O(1) extra space.',
    starter: 'compare adjacent values, remember the last direction and reset on an equal pair',
    examples: [
      { input: '6\n1 3 2 4 3 5', output: 'Longest alternating: 6', explanation: 'The comparisons go up, down, up, down, up.' },
    ],
    tests: [
      { input: '5\n1 2 3 4 5', output: 'Longest alternating: 2', hidden: false },
      { input: '4\n5 1 4 2', output: 'Longest alternating: 4', hidden: false },
      { input: '5\n2 2 1 3 2', output: 'Longest alternating: 4', hidden: true },
    ],
    hints: [
      'When a comparison repeats the previous direction, the current run can restart at length 2.',
      'An equal pair restarts the run at length 1 because it contributes no direction.',
    ],
    explanation: 'The scan keeps the current run and its last direction. A direction change extends the run; a repeated direction or equality resets it.',
    hindi: 'Last direction yaad rakho; direction badle to run badhao, same ya equal ho to reset karo.',
    tags: ['arrays', 'two-pointer', 'runs', 'comparisons'],
    sol: {
      java: String.raw`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int best = 1;
        int current = 1;
        int lastDir = 0;
        for (int i = 1; i < n; i++) {
            int dir = Integer.compare(a[i], a[i - 1]);
            if (dir == 0) {
                current = 1;
                lastDir = 0;
            } else if (lastDir == 0 || dir != lastDir) {
                current++;
                lastDir = dir;
            } else {
                current = 2;
                lastDir = dir;
            }
            if (current > best) best = current;
        }
        System.out.println("Longest alternating: " + best);
        sc.close();
    }
}`,
      python: String.raw`n = int(input())
values = list(map(int, input().split()))
best = 1
current = 1
last_dir = 0
for i in range(1, n):
    direction = (values[i] > values[i - 1]) - (values[i] < values[i - 1])
    if direction == 0:
        current = 1
        last_dir = 0
    elif last_dir == 0 or direction != last_dir:
        current += 1
        last_dir = direction
    else:
        current = 2
        last_dir = direction
    best = max(best, current)
print(f"Longest alternating: {best}")`,
      c: String.raw`#include <stdio.h>

int main(void) {
    int n, a[100];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int best = 1, current = 1, last_dir = 0;
    for (int i = 1; i < n; i++) {
        int dir = (a[i] > a[i - 1]) - (a[i] < a[i - 1]);
        if (dir == 0) {
            current = 1;
            last_dir = 0;
        } else if (last_dir == 0 || dir != last_dir) {
            current++;
            last_dir = dir;
        } else {
            current = 2;
            last_dir = dir;
        }
        if (current > best) best = current;
    }
    printf("Longest alternating: %d\n", best);
    return 0;
}`,
      cpp: String.raw`#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    int best = 1, current = 1, lastDir = 0;
    for (int i = 1; i < n; ++i) {
        int dir = (a[i] > a[i - 1]) - (a[i] < a[i - 1]);
        if (dir == 0) {
            current = 1;
            lastDir = 0;
        } else if (lastDir == 0 || dir != lastDir) {
            current++;
            lastDir = dir;
        } else {
            current = 2;
            lastDir = dir;
        }
        best = max(best, current);
    }
    cout << "Longest alternating: " << best << endl;
    return 0;
}`,
    },
  },
];

module.exports = { problems };

#!/usr/bin/env ts-node

import { ProblemModel } from "../models/Problem";
import { database } from "../utils/database";
import { logger } from "../utils/logger";
import {
  ProblemDifficulty,
  ProblemCategory,
  ProgrammingLanguage,
} from "../types/problem";

const sampleProblems = [
  {
    title: "Two Sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: ProblemDifficulty.EASY,
    categories: [ProblemCategory.ARRAYS],
    tags: ["array", "hash-table", "two-pointers"],
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2].",
      },
    ],
    constraints: {
      timeLimit: 5,
      memoryLimit: 128,
      inputSize:
        "2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9, -10^9 <= target <= 10^9",
    },
    testCases: [
      {
        input: "[2,7,11,15]\n9",
        expectedOutput: "[0,1]",
        isHidden: false,
        points: 20,
      },
      {
        input: "[3,2,4]\n6",
        expectedOutput: "[1,2]",
        isHidden: false,
        points: 20,
      },
      {
        input: "[3,3]\n6",
        expectedOutput: "[0,1]",
        isHidden: true,
        points: 20,
      },
      {
        input: "[1,2,3,4,5]\n8",
        expectedOutput: "[2,4]",
        isHidden: true,
        points: 20,
      },
      {
        input: "[-1,-2,-3,-4,-5]\n-8",
        expectedOutput: "[2,4]",
        isHidden: true,
        points: 20,
      },
    ],
    solutionTemplate: {
      [ProgrammingLanguage.PYTHON]: `def two_sum(nums, target):
    """
    :type nums: List[int]
    :type target: int
    :rtype: List[int]
    """
    # Your solution here
    pass

# Read input
nums = list(map(int, input().split()))
target = int(input())

# Solve and print result
result = two_sum(nums, target)
print(result)`,
      [ProgrammingLanguage.JAVASCRIPT]: `function twoSum(nums, target) {
    // Your solution here
    
}

// Read input
const nums = require('fs').readFileSync(0, 'utf-8').trim().split('\\n')[0].split(' ').map(Number);
const target = parseInt(require('fs').readFileSync(0, 'utf-8').trim().split('\\n')[1]);

// Solve and print result
const result = twoSum(nums, target);
console.log(JSON.stringify(result));`,
      [ProgrammingLanguage.JAVA]: `import java.util.*;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your solution here
        return new int[]{};
    }
    
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] numsStr = sc.nextLine().split(" ");
        int[] nums = new int[numsStr.length];
        for (int i = 0; i < numsStr.length; i++) {
            nums[i] = Integer.parseInt(numsStr[i]);
        }
        int target = sc.nextInt();
        
        Solution solution = new Solution();
        int[] result = solution.twoSum(nums, target);
        System.out.println(Arrays.toString(result));
    }
}`,
      [ProgrammingLanguage.CPP]: `#include <iostream>
#include <vector>
#include <sstream>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your solution here
        return {};
    }
};

int main() {
    string line;
    getline(cin, line);
    istringstream iss(line);
    vector<int> nums;
    int num;
    while (iss >> num) {
        nums.push_back(num);
    }
    
    int target;
    cin >> target;
    
    Solution solution;
    vector<int> result = solution.twoSum(nums, target);
    cout << "[" << result[0] << "," << result[1] << "]" << endl;
    
    return 0;
}`,
    },
    hints: [
      "Try using a hash map to store numbers you've seen before.",
      "For each number, check if target - number exists in your hash map.",
    ],
    isActive: true,
    createdBy: "system",
  },
  {
    title: "Reverse Linked List",
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: ProblemDifficulty.EASY,
    categories: [ProblemCategory.LINKED_LISTS],
    tags: ["linked-list", "recursion", "iterative"],
    examples: [
      {
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]",
      },
      {
        input: "head = [1,2]",
        output: "[2,1]",
      },
      {
        input: "head = []",
        output: "[]",
      },
    ],
    constraints: {
      timeLimit: 5,
      memoryLimit: 128,
      inputSize:
        "The number of nodes in the list is the range [0, 5000]. -5000 <= Node.val <= 5000",
    },
    testCases: [
      {
        input: "1 2 3 4 5",
        expectedOutput: "5 4 3 2 1",
        isHidden: false,
        points: 25,
      },
      {
        input: "1 2",
        expectedOutput: "2 1",
        isHidden: false,
        points: 25,
      },
      {
        input: "<empty>",
        expectedOutput: "<empty>",
        isHidden: true,
        points: 25,
      },
      {
        input: "1",
        expectedOutput: "1",
        isHidden: true,
        points: 25,
      },
    ],
    solutionTemplate: {
      [ProgrammingLanguage.PYTHON]: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    """
    :type head: ListNode
    :rtype: ListNode
    """
    # Your solution here
    pass

# Helper functions for input/output
def build_list(values):
    if not values:
        return None
    head = ListNode(values[0])
    current = head
    for val in values[1:]:
        current.next = ListNode(val)
        current = current.next
    return head

def list_to_array(head):
    result = []
    current = head
    while current:
        result.append(current.val)
        current = current.next
    return result

# Read input and solve
line = input().strip()
if line:
    values = list(map(int, line.split()))
    head = build_list(values)
else:
    head = None

reversed_head = reverse_list(head)
result = list_to_array(reversed_head)
print(' '.join(map(str, result)) if result else '')`,
      [ProgrammingLanguage.JAVA]: `class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

public class Solution {
    public ListNode reverseList(ListNode head) {
        // Your solution here
        return head;
    }
    
    // Helper methods for input/output
    public static ListNode buildList(int[] values) {
        if (values.length == 0) return null;
        ListNode head = new ListNode(values[0]);
        ListNode current = head;
        for (int i = 1; i < values.length; i++) {
            current.next = new ListNode(values[i]);
            current = current.next;
        }
        return head;
    }
    
    public static void printList(ListNode head) {
        if (head == null) {
            System.out.println("");
            return;
        }
        StringBuilder sb = new StringBuilder();
        while (head != null) {
            sb.append(head.val);
            if (head.next != null) sb.append(" ");
            head = head.next;
        }
        System.out.println(sb.toString());
    }
}`,
    },
    hints: [
      "Think about changing the direction of the pointers.",
      "You can solve this iteratively or recursively.",
    ],
    isActive: true,
    createdBy: "system",
  },
  {
    title: "Valid Parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: ProblemDifficulty.EASY,
    categories: [ProblemCategory.STRINGS],
    tags: ["string", "stack"],
    examples: [
      {
        input: 's = "()"',
        output: "true",
      },
      {
        input: 's = "()[]{}"',
        output: "true",
      },
      {
        input: 's = "(]"',
        output: "false",
      },
    ],
    constraints: {
      timeLimit: 5,
      memoryLimit: 128,
      inputSize:
        "1 <= s.length <= 10^4, s consists of parentheses only '()[]{}'.",
    },
    testCases: [
      {
        input: "()",
        expectedOutput: "true",
        isHidden: false,
        points: 20,
      },
      {
        input: "()[]{}",
        expectedOutput: "true",
        isHidden: false,
        points: 20,
      },
      {
        input: "(]",
        expectedOutput: "false",
        isHidden: false,
        points: 20,
      },
      {
        input: "([)]",
        expectedOutput: "false",
        isHidden: true,
        points: 20,
      },
      {
        input: "{[]}",
        expectedOutput: "true",
        isHidden: true,
        points: 20,
      },
    ],
    solutionTemplate: {
      [ProgrammingLanguage.PYTHON]: `def is_valid(s):
    """
    :type s: str
    :rtype: bool
    """
    # Your solution here
    pass

# Read input
s = input().strip()

# Solve and print result
result = is_valid(s)
print("true" if result else "false")`,
      [ProgrammingLanguage.JAVASCRIPT]: `function isValid(s) {
    // Your solution here
    
}

// Read input
const s = require('fs').readFileSync(0, 'utf-8').trim();

// Solve and print result
const result = isValid(s);
console.log(result ? "true" : "false");`,
    },
    hints: [
      "Use a stack data structure.",
      "Push opening brackets onto the stack, pop when you see closing brackets.",
    ],
    isActive: true,
    createdBy: "system",
  },
  {
    title: "Longest Common Subsequence",
    description: `Given two strings text1 and text2, return the length of their longest common subsequence. If there is no common subsequence, return 0.

A subsequence of a string is a new string generated from the original string with some characters (can be none) deleted without changing the relative order of the remaining characters.

For example, "ace" is a subsequence of "abcde".

A common subsequence of two strings is a subsequence that is common to both strings.`,
    difficulty: ProblemDifficulty.MEDIUM,
    categories: [ProblemCategory.DYNAMIC_PROGRAMMING],
    tags: ["string", "dynamic-programming"],
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: "3",
        explanation:
          'The longest common subsequence is "ace" and its length is 3.',
      },
      {
        input: 'text1 = "abc", text2 = "abc"',
        output: "3",
        explanation:
          'The longest common subsequence is "abc" and its length is 3.',
      },
      {
        input: 'text1 = "abc", text2 = "def"',
        output: "0",
        explanation: "There is no such common subsequence, so the result is 0.",
      },
    ],
    constraints: {
      timeLimit: 10,
      memoryLimit: 256,
      inputSize:
        "1 <= text1.length, text2.length <= 1000, text1 and text2 consist of only lowercase English characters.",
    },
    testCases: [
      {
        input: "abcde\nace",
        expectedOutput: "3",
        isHidden: false,
        points: 25,
      },
      {
        input: "abc\nabc",
        expectedOutput: "3",
        isHidden: false,
        points: 25,
      },
      {
        input: "abc\ndef",
        expectedOutput: "0",
        isHidden: true,
        points: 25,
      },
      {
        input: "ezupkr\nubmrapg",
        expectedOutput: "2",
        isHidden: true,
        points: 25,
      },
    ],
    solutionTemplate: {
      [ProgrammingLanguage.PYTHON]: `def longest_common_subsequence(text1, text2):
    """
    :type text1: str
    :type text2: str
    :rtype: int
    """
    # Your solution here
    pass

# Read input
text1 = input().strip()
text2 = input().strip()

# Solve and print result
result = longest_common_subsequence(text1, text2)
print(result)`,
    },
    hints: [
      "This is a classic dynamic programming problem.",
      "Create a 2D DP table where dp[i][j] represents the LCS length for text1[0:i] and text2[0:j].",
      "If characters match, dp[i][j] = dp[i-1][j-1] + 1. Otherwise, dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
    ],
    isActive: true,
    createdBy: "system",
  },
  {
    title: "Merge k Sorted Lists",
    description: `You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.

Merge all the linked-lists into one sorted linked-list and return it.`,
    difficulty: ProblemDifficulty.HARD,
    categories: [ProblemCategory.LINKED_LISTS],
    tags: ["linked-list", "divide-and-conquer", "heap", "merge-sort"],
    examples: [
      {
        input: "lists = [[1,4,5],[1,3,4],[2,6]]",
        output: "[1,1,2,3,4,4,5,6]",
        explanation:
          "The linked-lists are: [1->4->5, 1->3->4, 2->6]. Merging them into one sorted list: 1->1->2->3->4->4->5->6.",
      },
      {
        input: "lists = []",
        output: "[]",
      },
      {
        input: "lists = [[]]",
        output: "[]",
      },
    ],
    constraints: {
      timeLimit: 15,
      memoryLimit: 512,
      inputSize:
        "k == lists.length, 0 <= k <= 10^4, 0 <= lists[i].length <= 500, -10^4 <= lists[i][j] <= 10^4",
    },
    testCases: [
      {
        input: "3\n1 4 5\n1 3 4\n2 6",
        expectedOutput: "1 1 2 3 4 4 5 6",
        isHidden: false,
        points: 50,
      },
      {
        input: "0",
        expectedOutput: "(empty)",
        isHidden: false,
        points: 25,
      },
      {
        input: "1",
        expectedOutput: "(empty)",
        isHidden: true,
        points: 25,
      },
    ],
    solutionTemplate: {
      [ProgrammingLanguage.PYTHON]: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_k_lists(lists):
    """
    :type lists: List[ListNode]
    :rtype: ListNode
    """
    # Your solution here
    pass

# Helper functions for input/output
def build_list(values):
    if not values:
        return None
    head = ListNode(values[0])
    current = head
    for val in values[1:]:
        current.next = ListNode(val)
        current = current.next
    return head

def list_to_array(head):
    result = []
    current = head
    while current:
        result.append(current.val)
        current = current.next
    return result

# Read input
k = int(input())
lists = []
for _ in range(k):
    line = input().strip()
    if line:
        values = list(map(int, line.split()))
        lists.append(build_list(values))
    else:
        lists.append(None)

# Solve and print result
merged = merge_k_lists(lists)
result = list_to_array(merged)
print(' '.join(map(str, result)) if result else '')`,
    },
    hints: [
      "You can use a min-heap to efficiently get the smallest element from all lists.",
      "Alternatively, use divide and conquer: merge lists pair by pair.",
      "The brute force approach would be to collect all values and sort them.",
    ],
    isActive: true,
    createdBy: "system",
  },
];

async function seedProblems(): Promise<void> {
  try {
    logger.info("Starting problem seeding...");

    // Connect to database
    await database.connect();

    // Clear existing problems
    await ProblemModel.deleteMany({});
    logger.info("Cleared existing problems");

    // Insert sample problems using create() to trigger pre-save middleware (slug generation)
    const insertedProblems = await ProblemModel.create(sampleProblems);
    logger.info(`Successfully seeded ${insertedProblems.length} problems`);

    // Log problem titles
    insertedProblems.forEach((problem: any, index: number) => {
      const cats = Array.isArray(problem.categories)
        ? problem.categories.join(",")
        : String(problem.categories || "");
      logger.info(
        `${index + 1}. ${problem.title} (${problem.difficulty}) - ${cats}`
      );
    });

    process.exit(0);
  } catch (error) {
    logger.error("Failed to seed problems:", error);
    process.exit(1);
  }
}

// Run the seeding function
if (require.main === module) {
  seedProblems();
}

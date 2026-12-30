#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <time.h>


#define DATA_FILE "contacts.txt"
#define DELETED_FILE "deleted.txt"
#define BACKUP_FILE "contacts_backup.txt"
#define EXPORT_FILE "contacts_export.csv"
#define HASH_SIZE 1009
#define TRIE_ALPHABET 27
#define MAX_RECENT 10
#define MAX_NAME 60
#define MAX_PHONE 25
#define MAX_EMAIL 60
#define MAX_ADDR 100
#define MAX_CAT 30
#define MAX_BDAY 20
#define MAX_STR 100

typedef struct Contact {
    int id;
    char name[MAX_NAME];
    char phone[MAX_PHONE];
    char email[MAX_EMAIL];
    char address[MAX_ADDR];
    char category[MAX_CAT];
    char birthday[MAX_BDAY];
    int favorite;
    int emergency;
    int callCount;
    struct Contact *hashNext;
} Contact;

typedef struct TrieNode {
    struct TrieNode *children[TRIE_ALPHABET];
    Contact *contact;
} TrieNode;

typedef struct LRUNode {
    Contact *contact;
    struct LRUNode *prev;
    struct LRUNode *next;
} LRUNode;

Contact **contacts = NULL;
int contactCount = 0;
int contactCapacity = 0;
int nextId = 1;
Contact **deleted = NULL;
int deletedCount = 0;
int deletedCapacity = 0;
Contact *hashTable[HASH_SIZE];
TrieNode *trieRoot = NULL;
LRUNode *lruHead = NULL;
LRUNode *lruTail = NULL;
int lruSize = 0;

void rebuildIndexes(void);
void saveAll(void);
void loadAll(void);

void readLine(char *buffer, int size) {
    if (fgets(buffer, size, stdin) != NULL) {
        size_t len = strlen(buffer);
        while (len > 0 && (buffer[len - 1] == '\n' || buffer[len - 1] == '\r')) {
            buffer[--len] = '\0';
        }
    } else {
        buffer[0] = '\0';
    }
}

int readInt(const char *prompt) {
    char line[40];
    char *end;
    long value;
    while (1) {
        printf("%s", prompt);
        readLine(line, sizeof(line));
        value = strtol(line, &end, 10);
        while (*end != '\0' && isspace((unsigned char)*end)) {
            end++;
        }
        if (line[0] != '\0' && *end == '\0') {
            return (int)value;
        }
        printf("Please enter a valid number.\n");
    }
}

void toLowerStr(const char *src, char *dest) {
    int i = 0;
    while (src[i] != '\0') {
        dest[i] = (char)tolower((unsigned char)src[i]);
        i++;
    }
    dest[i] = '\0';
}

int strCaseCmp(const char *a, const char *b) {
    while (*a != '\0' && *b != '\0') {
        char ca = (char)tolower((unsigned char)*a);
        char cb = (char)tolower((unsigned char)*b);
        if (ca != cb) {
            return ca - cb;
        }
        a++;
        b++;
    }
    return (char)tolower((unsigned char)*a) - (char)tolower((unsigned char)*b);
}

int isValidPhone(const char *phone) {
    int len = (int)strlen(phone);
    int i;
    if (len == 11) {
        if (phone[0] != '0' || phone[1] != '1') {
            return 0;
        }
        for (i = 0; i < len; i++) {
            if (isdigit((unsigned char)phone[i]) == 0) {
                return 0;
            }
        }
        return 1;
    }
    if (len == 14 && phone[0] == '+') {
        if (strncmp(phone, "+8801", 5) != 0) {
            return 0;
        }
        for (i = 1; i < len; i++) {
            if (isdigit((unsigned char)phone[i]) == 0) {
                return 0;
            }
        }
        return 1;
    }
    return 0;
}

int isValidEmail(const char *email) {
    const char *at = strchr(email, '@');
    if (at == NULL) {
        return 0;
    }
    if (strchr(at, '.') == NULL) {
        return 0;
    }
    if (at == email) {
        return 0;
    }
    return 1;
}

void cleanField(char *text) {
    int i;
    for (i = 0; text[i] != '\0'; i++) {
        if (text[i] == '|') {
            text[i] = '/';
        }
    }
}

Contact *createContact(void) {
    Contact *c = (Contact *)malloc(sizeof(Contact));
    if (c == NULL) {
        printf("Memory allocation failed.\n");
        exit(1);
    }
    memset(c, 0, sizeof(Contact));
    c->hashNext = NULL;
    return c;
}

void ensureContactCapacity(void) {
    if (contactCount >= contactCapacity) {
        if (contactCapacity == 0) {
            contactCapacity = 32;
        } else {
            contactCapacity = contactCapacity * 2;
        }
        contacts = (Contact **)realloc(contacts, contactCapacity * sizeof(Contact *));
    }
}

void ensureDeletedCapacity(void) {
    if (deletedCount >= deletedCapacity) {
        if (deletedCapacity == 0) {
            deletedCapacity = 32;
        } else {
            deletedCapacity = deletedCapacity * 2;
        }
        deleted = (Contact **)realloc(deleted, deletedCapacity * sizeof(Contact *));
    }
}

Contact *findById(int id) {
    int i;
    for (i = 0; i < contactCount; i++) {
        if (contacts[i]->id == id) {
            return contacts[i];
        }
    }
    return NULL;
}

int findIndexById(int id) {
    int i;
    for (i = 0; i < contactCount; i++) {
        if (contacts[i]->id == id) {
            return i;
        }
    }
    return -1;
}

int findDeletedIndexById(int id) {
    int i;
    for (i = 0; i < deletedCount; i++) {
        if (deleted[i]->id == id) {
            return i;
        }
    }
    return -1;
}

int getTrieIndex(char c) {
    if (c >= 'a' && c <= 'z') {
        return c - 'a';
    }
    if (c >= 'A' && c <= 'Z') {
        return c - 'A';
    }
    if (c == ' ') {
        return 26;
    }
    return -1;
}

TrieNode *createTrieNode(void) {
    TrieNode *node = (TrieNode *)calloc(1, sizeof(TrieNode));
    return node;
}

void freeTrie(TrieNode *node) {
    int i;
    if (node == NULL) {
        return;
    }
    for (i = 0; i < TRIE_ALPHABET; i++) {
        freeTrie(node->children[i]);
    }
    free(node);
}

void insertTrie(Contact *c) {
    TrieNode *node = trieRoot;
    int i;
    if (trieRoot == NULL) {
        trieRoot = createTrieNode();
        node = trieRoot;
    }
    for (i = 0; c->name[i] != '\0'; i++) {
        int idx = getTrieIndex(c->name[i]);
        if (idx == -1) {
            continue;
        }
        if (node->children[idx] == NULL) {
            node->children[idx] = createTrieNode();
        }
        node = node->children[idx];
    }
    if (node->contact == NULL) {
        node->contact = c;
    }
}

void collectTrie(TrieNode *node, Contact **results, int *count) {
    int i;
    if (node == NULL) {
        return;
    }
    if (node->contact != NULL) {
        results[*count] = node->contact;
        (*count)++;
    }
    for (i = 0; i < TRIE_ALPHABET; i++) {
        collectTrie(node->children[i], results, count);
    }
}

Contact *searchTrieExactSilent(const char *name) {
    TrieNode *node = trieRoot;
    int i;
    if (node == NULL) {
        return NULL;
    }
    for (i = 0; name[i] != '\0'; i++) {
        int idx = getTrieIndex(name[i]);
        if (idx == -1) {
            continue;
        }
        if (node->children[idx] == NULL) {
            return NULL;
        }
        node = node->children[idx];
    }
    return node->contact;
}

unsigned long hashPhone(const char *str) {
    unsigned long hash = 5381;
    int c;
    while ((c = (unsigned char)*str++) != 0) {
        hash = ((hash << 5) + hash) + (unsigned long)c;
    }
    return hash % HASH_SIZE;
}

void insertHash(Contact *c) {
    unsigned long idx = hashPhone(c->phone);
    c->hashNext = hashTable[idx];
    hashTable[idx] = c;
}

Contact *searchHashByPhone(const char *phone) {
    unsigned long idx = hashPhone(phone);
    Contact *curr = hashTable[idx];
    while (curr != NULL) {
        if (strcmp(curr->phone, phone) == 0) {
            return curr;
        }
        curr = curr->hashNext;
    }
    return NULL;
}

void rebuildIndexes(void) {
    int i;
    memset(hashTable, 0, sizeof(hashTable));
    freeTrie(trieRoot);
    trieRoot = createTrieNode();
    for (i = 0; i < contactCount; i++) {
        contacts[i]->hashNext = NULL;
        insertHash(contacts[i]);
        insertTrie(contacts[i]);
    }
}

void addContactToMemory(Contact *c) {
    ensureContactCapacity();
    contacts[contactCount] = c;
    contactCount++;
    insertHash(c);
    insertTrie(c);
}

void saveListToFile(Contact **list, int count, const char *fileName) {
    FILE *fp = fopen(fileName, "w");
    int i;
    if (fp == NULL) {
        printf("Could not save %s.\n", fileName);
        return;
    }
    for (i = 0; i < count; i++) {
        fprintf(fp, "%d|%s|%s|%s|%s|%s|%s|%d|%d|%d\n",
            list[i]->id, list[i]->name, list[i]->phone, list[i]->email,
            list[i]->address, list[i]->category, list[i]->birthday,
            list[i]->favorite, list[i]->emergency, list[i]->callCount);
    }
    fclose(fp);
}

void saveAll(void) {
    saveListToFile(contacts, contactCount, DATA_FILE);
    saveListToFile(deleted, deletedCount, DELETED_FILE);
}

void loadListFromFile(Contact ***list, int *count, int *capacity, const char *fileName, int isMain) {
    FILE *fp = fopen(fileName, "r");
    char line[500];
    if (fp == NULL) {
        return;
    }
    while (fgets(line, sizeof(line), fp) != NULL) {
        Contact *node = createContact();
        int fields;
        line[strcspn(line, "\n")] = '\0';
        line[strcspn(line, "\r")] = '\0';
        if (strlen(line) == 0) {
            free(node);
            continue;
        }
        fields = sscanf(line, "%d|%59[^|]|%24[^|]|%59[^|]|%99[^|]|%29[^|]|%19[^|]|%d|%d|%d",
            &node->id, node->name, node->phone, node->email,
            node->address, node->category, node->birthday,
            &node->favorite, &node->emergency, &node->callCount);
        if (fields == 10) {
            if (*count >= *capacity) {
                if (*capacity == 0) {
                    *capacity = 32;
                } else {
                    *capacity = *capacity * 2;
                }
                *list = (Contact **)realloc(*list, *capacity * sizeof(Contact *));
            }
            (*list)[*count] = node;
            (*count)++;
            if (isMain == 1 && node->id >= nextId) {
                nextId = node->id + 1;
            }
            if (isMain == 0 && node->id >= nextId) {
                nextId = node->id + 1;
            }
        } else {
            free(node);
        }
    }
    fclose(fp);
}

void createSampleData(void) {
    Contact *c;
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Samiul Islam");
    strcpy(c->phone, "01712345678");
    strcpy(c->email, "samiul@diu.edu.bd");
    strcpy(c->address, "Daffodil Smart City, Savar");
    strcpy(c->category, "University");
    strcpy(c->birthday, "01-01-2005");
    c->favorite = 1;
    c->emergency = 0;
    c->callCount = 12;
    addContactToMemory(c);
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Sakib Hasan");
    strcpy(c->phone, "01812345679");
    strcpy(c->email, "sakib@gmail.com");
    strcpy(c->address, "Dhaka");
    strcpy(c->category, "Friends");
    strcpy(c->birthday, "02-02-2005");
    c->favorite = 0;
    c->emergency = 0;
    c->callCount = 8;
    addContactToMemory(c);
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Sadman Sakib");
    strcpy(c->phone, "01912345680");
    strcpy(c->email, "sadman@gmail.com");
    strcpy(c->address, "Dhaka");
    strcpy(c->category, "Friends");
    strcpy(c->birthday, "03-03-2005");
    c->favorite = 0;
    c->emergency = 0;
    c->callCount = 5;
    addContactToMemory(c);
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Farzana Biswas");
    strcpy(c->phone, "01612345681");
    strcpy(c->email, "farzana@diu.edu.bd");
    strcpy(c->address, "Savar");
    strcpy(c->category, "University");
    strcpy(c->birthday, "04-04-2005");
    c->favorite = 1;
    c->emergency = 1;
    c->callCount = 10;
    addContactToMemory(c);
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Abir Hasan");
    strcpy(c->phone, "01512345682");
    strcpy(c->email, "abir@gmail.com");
    strcpy(c->address, "Dhaka");
    strcpy(c->category, "University");
    strcpy(c->birthday, "05-05-2005");
    c->favorite = 0;
    c->emergency = 0;
    c->callCount = 3;
    addContactToMemory(c);
    c = createContact();
    c->id = nextId++;
    strcpy(c->name, "Tanvir Ahmed");
    strcpy(c->phone, "01312345683");
    strcpy(c->email, "tanvir@gmail.com");
    strcpy(c->address, "Dhaka");
    strcpy(c->category, "Work");
    strcpy(c->birthday, "06-06-2005");
    c->favorite = 0;
    c->emergency = 0;
    c->callCount = 7;
    addContactToMemory(c);
    saveAll();
}

void loadAll(void) {
    FILE *fp = fopen(DATA_FILE, "r");
    if (fp == NULL) {
        createSampleData();
        return;
    }
    fclose(fp);
    loadListFromFile(&contacts, &contactCount, &contactCapacity, DATA_FILE, 1);
    loadListFromFile(&deleted, &deletedCount, &deletedCapacity, DELETED_FILE, 0);
}

int compareContacts(Contact *a, Contact *b, int mode) {
    char n1[MAX_NAME];
    char n2[MAX_NAME];
    if (mode == 2) {
        if (b->callCount != a->callCount) {
            return b->callCount - a->callCount;
        }
    }
    toLowerStr(a->name, n1);
    toLowerStr(b->name, n2);
    if (mode == 1) {
        return strcmp(n2, n1);
    }
    return strcmp(n1, n2);
}

void mergeContacts(Contact **arr, int left, int mid, int right, int mode) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    Contact **L = (Contact **)malloc(n1 * sizeof(Contact *));
    Contact **R = (Contact **)malloc(n2 * sizeof(Contact *));
    int i = 0;
    int j = 0;
    int k = left;
    int p;
    for (p = 0; p < n1; p++) {
        L[p] = arr[left + p];
    }
    for (p = 0; p < n2; p++) {
        R[p] = arr[mid + 1 + p];
    }
    while (i < n1 && j < n2) {
        if (compareContacts(L[i], R[j], mode) <= 0) {
            arr[k] = L[i];
            i++;
            k++;
        } else {
            arr[k] = R[j];
            j++;
            k++;
        }
    }
    while (i < n1) {
        arr[k] = L[i];
        i++;
        k++;
    }
    while (j < n2) {
        arr[k] = R[j];
        j++;
        k++;
    }
    free(L);
    free(R);
}

void mergeSortContacts(Contact **arr, int left, int right, int mode) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSortContacts(arr, left, mid, mode);
        mergeSortContacts(arr, mid + 1, right, mode);
        mergeContacts(arr, left, mid, right, mode);
    }
}

int min3(int a, int b, int c) {
    int m = a;
    if (b < m) {
        m = b;
    }
    if (c < m) {
        m = c;
    }
    return m;
}

int levenshteinDistance(const char *s1, const char *s2) {
    char a[MAX_STR];
    char b[MAX_STR];
    int m;
    int n;
    int dp[MAX_STR + 1][MAX_STR + 1];
    int i;
    int j;
    toLowerStr(s1, a);
    toLowerStr(s2, b);
    m = (int)strlen(a);
    n = (int)strlen(b);
    for (i = 0; i <= m; i++) {
        dp[i][0] = i;
    }
    for (j = 0; j <= n; j++) {
        dp[0][j] = j;
    }
    for (i = 1; i <= m; i++) {
        for (j = 1; j <= n; j++) {
            int cost = 0;
            if (a[i - 1] != b[j - 1]) {
                cost = 1;
            }
            dp[i][j] = min3(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
    }
    return dp[m][n];
}

void computeLPS(const char *pat, int len, int *lps) {
    int length = 0;
    int i = 1;
    lps[0] = 0;
    while (i < len) {
        if (pat[i] == pat[length]) {
            length++;
            lps[i] = length;
            i++;
        } else {
            if (length != 0) {
                length = lps[length - 1];
            } else {
                lps[i] = 0;
                i++;
            }
        }
    }
}

int kmpContains(const char *text, const char *pattern) {
    char t[MAX_STR];
    char p[MAX_STR];
    int n;
    int m;
    int lps[MAX_STR];
    int i = 0;
    int j = 0;
    toLowerStr(text, t);
    toLowerStr(pattern, p);
    n = (int)strlen(t);
    m = (int)strlen(p);
    if (m == 0) {
        return 1;
    }
    if (m > n) {
        return 0;
    }
    computeLPS(p, m, lps);
    while (i < n) {
        if (p[j] == t[i]) {
            i++;
            j++;
        }
        if (j == m) {
            return 1;
        } else {
            if (i < n && p[j] != t[i]) {
                if (j != 0) {
                    j = lps[j - 1];
                } else {
                    i++;
                }
            }
        }
    }
    return 0;
}

void heapifyDown(Contact **heap, int n, int i) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    Contact *temp;
    if (left < n && heap[left]->callCount > heap[largest]->callCount) {
        largest = left;
    }
    if (right < n && heap[right]->callCount > heap[largest]->callCount) {
        largest = right;
    }
    if (largest != i) {
        temp = heap[i];
        heap[i] = heap[largest];
        heap[largest] = temp;
        heapifyDown(heap, n, largest);
    }
}

void removeLRUNode(LRUNode *node) {
    if (node == NULL) {
        return;
    }
    if (node->prev != NULL) {
        node->prev->next = node->next;
    } else {
        lruHead = node->next;
    }
    if (node->next != NULL) {
        node->next->prev = node->prev;
    } else {
        lruTail = node->prev;
    }
    lruSize--;
    free(node);
}

void removeContactFromLRU(Contact *c) {
    LRUNode *curr = lruHead;
    while (curr != NULL) {
        LRUNode *next = curr->next;
        if (curr->contact == c) {
            removeLRUNode(curr);
        }
        curr = next;
    }
}

void recordRecentCallLRU(Contact *c) {
    LRUNode *node;
    removeContactFromLRU(c);
    if (lruSize >= MAX_RECENT && lruTail != NULL) {
        removeLRUNode(lruTail);
    }
    node = (LRUNode *)malloc(sizeof(LRUNode));
    node->contact = c;
    node->prev = NULL;
    node->next = lruHead;
    if (lruHead != NULL) {
        lruHead->prev = node;
    }
    lruHead = node;
    if (lruTail == NULL) {
        lruTail = node;
    }
    lruSize++;
}

void printYesNo(int value) {
    if (value == 1) {
        printf("Yes");
    } else {
        printf("No");
    }
}

void printContact(Contact *c) {
    printf("\n----------------------------------------\n");
    printf("ID        : %d\n", c->id);
    printf("Name      : %s\n", c->name);
    printf("Phone     : %s\n", c->phone);
    printf("Email     : %s\n", c->email);
    printf("Address   : %s\n", c->address);
    printf("Category  : %s\n", c->category);
    printf("Birthday  : %s\n", c->birthday);
    printf("Favorite  : ");
    printYesNo(c->favorite);
    printf("\nEmergency : ");
    printYesNo(c->emergency);
    printf("\nCalls     : %d\n", c->callCount);
    printf("----------------------------------------\n");
}

void printRow(Contact *c) {
    printf("| %-3d | %-22.22s | %-15.15s | %-25.25s | %-5d |\n",
        c->id, c->name, c->phone, c->email, c->callCount);
}

void printTableHeader(void) {
    printf("+-----+------------------------+-----------------+---------------------------+-------+\n");
    printf("| ID  | Name                   | Phone           | Email                     | Calls |\n");
    printf("+-----+------------------------+-----------------+---------------------------+-------+\n");
}

void printTableFooter(void) {
    printf("+-----+------------------------+-----------------+---------------------------+-------+\n");
}

void addContact(void) {
    Contact *c = createContact();
    char temp[20];
    printf("\n--- Add New Contact ---\n");
    c->id = nextId;
    printf("Full name: ");
    readLine(c->name, MAX_NAME);
    printf("Phone (01XXXXXXXXX): ");
    readLine(c->phone, MAX_PHONE);
    if (c->name[0] == '\0' || c->phone[0] == '\0') {
        printf("Name and phone cannot be empty.\n");
        free(c);
        return;
    }
    if (isValidPhone(c->phone) == 0) {
        printf("Invalid phone number. Use 01XXXXXXXXX format.\n");
        free(c);
        return;
    }
    if (searchHashByPhone(c->phone) != NULL) {
        printf("Duplicate. This phone number already exists.\n");
        free(c);
        return;
    }
    printf("Email (optional): ");
    readLine(c->email, MAX_EMAIL);
    if (c->email[0] != '\0' && isValidEmail(c->email) == 0) {
        printf("Invalid email format.\n");
        free(c);
        return;
    }
    printf("Address (optional): ");
    readLine(c->address, MAX_ADDR);
    printf("Category (Family/Friends/Work/University/Other): ");
    readLine(c->category, MAX_CAT);
    if (c->category[0] == '\0') {
        strcpy(c->category, "Other");
    }
    printf("Birthday (DD-MM-YYYY, optional): ");
    readLine(c->birthday, MAX_BDAY);
    printf("Mark as Favorite (1 for Yes, 0 for No): ");
    readLine(temp, sizeof(temp));
    if (atoi(temp) == 1) {
        c->favorite = 1;
    } else {
        c->favorite = 0;
    }
    printf("Mark as Emergency (1 for Yes, 0 for No): ");
    readLine(temp, sizeof(temp));
    if (atoi(temp) == 1) {
        c->emergency = 1;
    } else {
        c->emergency = 0;
    }
    c->callCount = 0;
    cleanField(c->name);
    cleanField(c->phone);
    cleanField(c->email);
    cleanField(c->address);
    cleanField(c->category);
    cleanField(c->birthday);
    nextId++;
    addContactToMemory(c);
    saveAll();
    printf("Contact added. ID: %d\n", c->id);
}

void displayTable(void) {
    int i;
    printf("\n=== ALL CONTACTS (%d) ===\n", contactCount);
    printTableHeader();
    for (i = 0; i < contactCount; i++) {
        printRow(contacts[i]);
    }
    printTableFooter();
}

void viewAllContacts(void) {
    if (contactCount == 0) {
        printf("\nPhonebook is empty.\n");
        return;
    }
    mergeSortContacts(contacts, 0, contactCount - 1, 0);
    rebuildIndexes();
    displayTable();
}

void searchByName(void) {
    char query[MAX_NAME];
    TrieNode *node;
    Contact *results[1000];
    int resultCount = 0;
    int i;
    printf("\n--- Search by Name (Trie Prefix) ---\n");
    printf("Enter first few letters: ");
    readLine(query, MAX_NAME);
    if (query[0] == '\0') {
        return;
    }
    node = trieRoot;
    for (i = 0; query[i] != '\0'; i++) {
        int idx = getTrieIndex(query[i]);
        if (idx == -1) {
            continue;
        }
        if (node == NULL || node->children[idx] == NULL) {
            node = NULL;
            break;
        }
        node = node->children[idx];
    }
    if (node != NULL) {
        collectTrie(node, results, &resultCount);
    }
    if (resultCount > 0) {
        printf("Found %d contact(s) for prefix.\n", resultCount);
        printTableHeader();
        for (i = 0; i < resultCount; i++) {
            printRow(results[i]);
        }
        printTableFooter();
        return;
    }
    printf("No prefix match. Fuzzy suggestions (Levenshtein):\n");
    {
        int threshold = 2;
        int found = 0;
        if ((int)strlen(query) > 6) {
            threshold = 3;
        }
        for (i = 0; i < contactCount; i++) {
            char first[30];
            int p = 0;
            int distFull = levenshteinDistance(query, contacts[i]->name);
            while (contacts[i]->name[p] != ' ' && contacts[i]->name[p] != '\0' && p < 29) {
                first[p] = contacts[i]->name[p];
                p++;
            }
            first[p] = '\0';
            if (distFull <= threshold || levenshteinDistance(query, first) <= threshold) {
                if (found == 0) {
                    printTableHeader();
                }
                printRow(contacts[i]);
                found++;
            }
        }
        if (found > 0) {
            printTableFooter();
        } else {
            printf("No similar name found.\n");
        }
    }
}

void searchByPhone(void) {
    char phone[MAX_PHONE];
    Contact *c;
    printf("\n--- Search by Phone (Hash Table) ---\n");
    printf("Enter phone number: ");
    readLine(phone, MAX_PHONE);
    c = searchHashByPhone(phone);
    if (c == NULL) {
        printf("No contact found with this number.\n");
    } else {
        printContact(c);
    }
}

void searchSubstringKMP(void) {
    char pattern[MAX_STR];
    int i;
    int found = 0;
    printf("\n--- Substring / Last-4 Search (KMP) ---\n");
    printf("Enter part of name, phone or email: ");
    readLine(pattern, MAX_STR);
    if (pattern[0] == '\0') {
        return;
    }
    for (i = 0; i < contactCount; i++) {
        if (kmpContains(contacts[i]->name, pattern) == 1 ||
            kmpContains(contacts[i]->phone, pattern) == 1 ||
            kmpContains(contacts[i]->email, pattern) == 1) {
            if (found == 0) {
                printTableHeader();
            }
            printRow(contacts[i]);
            found++;
        }
    }
    if (found > 0) {
        printTableFooter();
        printf("KMP matched %d contact(s).\n", found);
    } else {
        printf("No substring match found.\n");
    }
}

void searchByCategory(void) {
    char category[MAX_CAT];
    int i;
    int found = 0;
    printf("\n--- Search by Category ---\n");
    printf("Enter category: ");
    readLine(category, MAX_CAT);
    for (i = 0; i < contactCount; i++) {
        if (strCaseCmp(contacts[i]->category, category) == 0) {
            printContact(contacts[i]);
            found = 1;
        }
    }
    if (found == 0) {
        printf("No contact in this category.\n");
    }
}

void editContact(void) {
    int id;
    Contact *c;
    char input[MAX_ADDR];
    id = readInt("Enter Contact ID to edit: ");
    c = findById(id);
    if (c == NULL) {
        printf("Contact not found.\n");
        return;
    }
    printContact(c);
    printf("Press Enter to keep the current value.\n");
    printf("New name [%s]: ", c->name);
    readLine(input, MAX_NAME);
    if (input[0] != '\0') {
        cleanField(input);
        strcpy(c->name, input);
    }
    printf("New phone [%s]: ", c->phone);
    readLine(input, MAX_PHONE);
    if (input[0] != '\0') {
        Contact *dup = searchHashByPhone(input);
        if (dup != NULL && dup != c) {
            printf("That phone belongs to another contact. Keeping old number.\n");
        } else {
            if (isValidPhone(input) == 0) {
                printf("Invalid phone. Keeping old number.\n");
            } else {
                cleanField(input);
                strcpy(c->phone, input);
            }
        }
    }
    printf("New email [%s]: ", c->email);
    readLine(input, MAX_EMAIL);
    if (input[0] != '\0') {
        if (isValidEmail(input) == 0) {
            printf("Invalid email. Keeping old email.\n");
        } else {
            cleanField(input);
            strcpy(c->email, input);
        }
    }
    printf("New address [%s]: ", c->address);
    readLine(input, MAX_ADDR);
    if (input[0] != '\0') {
        cleanField(input);
        strcpy(c->address, input);
    }
    printf("New category [%s]: ", c->category);
    readLine(input, MAX_CAT);
    if (input[0] != '\0') {
        cleanField(input);
        strcpy(c->category, input);
    }
    printf("New birthday [%s]: ", c->birthday);
    readLine(input, MAX_BDAY);
    if (input[0] != '\0') {
        cleanField(input);
        strcpy(c->birthday, input);
    }
    rebuildIndexes();
    saveAll();
    printf("Contact updated.\n");
}

void deleteContact(void) {
    int id;
    int idx;
    int i;
    char confirm[10];
    Contact *c;
    id = readInt("Enter Contact ID to delete: ");
    idx = findIndexById(id);
    if (idx == -1) {
        printf("Contact not found.\n");
        return;
    }
    c = contacts[idx];
    printContact(c);
    printf("Confirm delete (y for yes, n for no): ");
    readLine(confirm, sizeof(confirm));
    if (confirm[0] != 'y' && confirm[0] != 'Y') {
        printf("Delete cancelled.\n");
        return;
    }
    removeContactFromLRU(c);
    for (i = idx; i < contactCount - 1; i++) {
        contacts[i] = contacts[i + 1];
    }
    contactCount--;
    ensureDeletedCapacity();
    deleted[deletedCount] = c;
    deletedCount++;
    rebuildIndexes();
    saveAll();
    printf("Contact moved to Recently Deleted. Use Undo to restore it.\n");
}

void undoDelete(void) {
    Contact *c;
    if (deletedCount == 0) {
        printf("Nothing to undo.\n");
        return;
    }
    c = deleted[deletedCount - 1];
    deletedCount--;
    if (searchHashByPhone(c->phone) != NULL) {
        printf("A contact with this phone already exists. Undo cancelled.\n");
        ensureDeletedCapacity();
        deleted[deletedCount] = c;
        deletedCount++;
        return;
    }
    addContactToMemory(c);
    saveAll();
    printf("Last deleted contact restored.\n");
    printContact(c);
}

void sortContacts(void) {
    int order;
    if (contactCount == 0) {
        printf("Phonebook is empty.\n");
        return;
    }
    printf("1. A to Z\n2. Z to A\n3. Most Called\n");
    order = readInt("Choose order: ");
    if (order == 2) {
        mergeSortContacts(contacts, 0, contactCount - 1, 1);
    } else {
        if (order == 3) {
            mergeSortContacts(contacts, 0, contactCount - 1, 2);
        } else {
            mergeSortContacts(contacts, 0, contactCount - 1, 0);
        }
    }
    rebuildIndexes();
    saveAll();
    printf("Contacts sorted.\n");
    displayTable();
}

void showFavorites(void) {
    int i;
    int found = 0;
    printf("\n=== FAVORITE CONTACTS ===\n");
    for (i = 0; i < contactCount; i++) {
        if (contacts[i]->favorite == 1) {
            printContact(contacts[i]);
            found = 1;
        }
    }
    if (found == 0) {
        printf("No favorite contacts.\n");
    }
}

void toggleFavorite(void) {
    int id;
    Contact *c;
    id = readInt("Enter Contact ID: ");
    c = findById(id);
    if (c == NULL) {
        printf("Contact not found.\n");
        return;
    }
    if (c->favorite == 1) {
        c->favorite = 0;
    } else {
        c->favorite = 1;
    }
    saveAll();
    printf("Favorite status changed to ");
    printYesNo(c->favorite);
    printf(".\n");
}

void showEmergencyContacts(void) {
    int i;
    int found = 0;
    printf("\n=== EMERGENCY CONTACTS ===\n");
    for (i = 0; i < contactCount; i++) {
        if (contacts[i]->emergency == 1) {
            printContact(contacts[i]);
            found = 1;
        }
    }
    if (found == 0) {
        printf("No emergency contacts marked.\n");
    }
}

void toggleEmergency(void) {
    int id;
    Contact *c;
    id = readInt("Enter Contact ID: ");
    c = findById(id);
    if (c == NULL) {
        printf("Contact not found.\n");
        return;
    }
    if (c->emergency == 1) {
        c->emergency = 0;
    } else {
        c->emergency = 1;
    }
    saveAll();
    printf("Emergency status changed to ");
    printYesNo(c->emergency);
    printf(".\n");
}

void viewRecentlyAdded(void) {
    int shownIds[10];
    int shown = 0;
    int i;
    int k;
    if (contactCount == 0) {
        printf("No contacts available.\n");
        return;
    }
    printf("\n=== RECENTLY ADDED (latest ID first) ===\n");
    printTableHeader();
    while (shown < 10 && shown < contactCount) {
        int bestId = -1;
        Contact *best = NULL;
        for (i = 0; i < contactCount; i++) {
            int already = 0;
            for (k = 0; k < shown; k++) {
                if (shownIds[k] == contacts[i]->id) {
                    already = 1;
                }
            }
            if (already == 0 && contacts[i]->id > bestId) {
                bestId = contacts[i]->id;
                best = contacts[i];
            }
        }
        if (best == NULL) {
            break;
        }
        printRow(best);
        shownIds[shown] = bestId;
        shown++;
    }
    printTableFooter();
}

void viewRecentlyDeleted(void) {
    int i;
    if (deletedCount == 0) {
        printf("Recently Deleted is empty.\n");
        return;
    }
    printf("\n=== RECENTLY DELETED ===\n");
    for (i = 0; i < deletedCount; i++) {
        printContact(deleted[i]);
    }
}

void restoreDeletedContact(void) {
    int id;
    int idx;
    int i;
    Contact *c;
    id = readInt("Enter deleted Contact ID to restore: ");
    idx = findDeletedIndexById(id);
    if (idx == -1) {
        printf("Deleted contact not found.\n");
        return;
    }
    c = deleted[idx];
    if (searchHashByPhone(c->phone) != NULL) {
        printf("A contact with this phone already exists. Restore cancelled.\n");
        return;
    }
    for (i = idx; i < deletedCount - 1; i++) {
        deleted[i] = deleted[i + 1];
    }
    deletedCount--;
    addContactToMemory(c);
    saveAll();
    printf("Contact restored.\n");
}

void permanentlyDeleteContact(void) {
    int id;
    int idx;
    int i;
    Contact *c;
    id = readInt("Enter deleted Contact ID to permanently remove: ");
    idx = findDeletedIndexById(id);
    if (idx == -1) {
        printf("Deleted contact not found.\n");
        return;
    }
    c = deleted[idx];
    for (i = idx; i < deletedCount - 1; i++) {
        deleted[i] = deleted[i + 1];
    }
    deletedCount--;
    free(c);
    saveAll();
    printf("Contact permanently deleted.\n");
}

void simulateCall(void) {
    char input[MAX_STR];
    Contact *target = NULL;
    int i;
    int id;
    printf("\n--- Simulate Phone Call ---\n");
    printf("Enter phone number or Contact ID: ");
    readLine(input, MAX_STR);
    target = searchHashByPhone(input);
    if (target == NULL) {
        id = atoi(input);
        for (i = 0; i < contactCount; i++) {
            if (contacts[i]->id == id) {
                target = contacts[i];
            }
        }
    }
    if (target == NULL) {
        printf("Contact not found.\n");
        return;
    }
    target->callCount++;
    recordRecentCallLRU(target);
    saveAll();
    printf("Calling %s (%s). Total calls: %d\n", target->name, target->phone, target->callCount);
}

void showTopFavorites(void) {
    Contact **heap;
    int i;
    int heapSize;
    int shown = 0;
    int k = 5;
    if (contactCount == 0) {
        printf("Phonebook is empty.\n");
        return;
    }
    if (k > contactCount) {
        k = contactCount;
    }
    heap = (Contact **)malloc(contactCount * sizeof(Contact *));
    for (i = 0; i < contactCount; i++) {
        heap[i] = contacts[i];
    }
    for (i = contactCount / 2 - 1; i >= 0; i--) {
        heapifyDown(heap, contactCount, i);
    }
    printf("\n=== TOP %d MOST CALLED (Max-Heap) ===\n", k);
    printTableHeader();
    heapSize = contactCount;
    for (i = 0; i < k && heapSize > 0; i++) {
        if (heap[0]->callCount > 0) {
            printRow(heap[0]);
            shown++;
        }
        heap[0] = heap[heapSize - 1];
        heapSize--;
        heapifyDown(heap, heapSize, 0);
    }
    printTableFooter();
    if (shown == 0) {
        printf("No calls made yet. Use Simulate Call first.\n");
    }
    free(heap);
}

void showRecentCalls(void) {
    LRUNode *curr;
    printf("\n=== RECENT CALLS (LRU, most recent first) ===\n");
    if (lruHead == NULL) {
        printf("No recent calls recorded in this session.\n");
        return;
    }
    printTableHeader();
    curr = lruHead;
    while (curr != NULL) {
        printRow(curr->contact);
        curr = curr->next;
    }
    printTableFooter();
}

void findDuplicates(void) {
    int i;
    int j;
    int found = 0;
    printf("\n=== DUPLICATE CHECK ===\n");
    for (i = 0; i < contactCount; i++) {
        for (j = i + 1; j < contactCount; j++) {
            if (strcmp(contacts[i]->phone, contacts[j]->phone) == 0) {
                printf("Duplicate phone %s: %s and %s\n", contacts[i]->phone, contacts[i]->name, contacts[j]->name);
                found = 1;
            }
        }
    }
    if (found == 0) {
        printf("No duplicate phone numbers found.\n");
    }
}

void showStatistics(void) {
    int i;
    int k;
    int total = 0;
    int favorites = 0;
    int emergency = 0;
    int totalCalls = 0;
    char groups[10][MAX_CAT];
    int counts[10];
    int gCount = 0;
    for (k = 0; k < 10; k++) {
        counts[k] = 0;
        groups[k][0] = '\0';
    }
    for (i = 0; i < contactCount; i++) {
        int found = 0;
        total++;
        if (contacts[i]->favorite == 1) {
            favorites++;
        }
        if (contacts[i]->emergency == 1) {
            emergency++;
        }
        totalCalls = totalCalls + contacts[i]->callCount;
        for (k = 0; k < gCount; k++) {
            if (strCaseCmp(groups[k], contacts[i]->category) == 0) {
                counts[k]++;
                found = 1;
            }
        }
        if (found == 0 && gCount < 10) {
            strcpy(groups[gCount], contacts[i]->category);
            counts[gCount] = 1;
            gCount++;
        }
    }
    printf("\n=== STATISTICS ===\n");
    printf("Total contacts     : %d\n", total);
    printf("Favorite contacts  : %d\n", favorites);
    printf("Emergency contacts : %d\n", emergency);
    printf("Total calls        : %d\n", totalCalls);
    printf("Recently deleted   : %d\n", deletedCount);
    for (k = 0; k < gCount; k++) {
        printf("%s : %d\n", groups[k], counts[k]);
    }
}

void exportCSV(void) {
    FILE *fp = fopen(EXPORT_FILE, "w");
    int i;
    if (fp == NULL) {
        printf("Could not create export file.\n");
        return;
    }
    fprintf(fp, "ID,Name,Phone,Email,Address,Category,Birthday,Favorite,Emergency,Calls\n");
    for (i = 0; i < contactCount; i++) {
        fprintf(fp, "%d,\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%d,%d,%d\n",
            contacts[i]->id, contacts[i]->name, contacts[i]->phone, contacts[i]->email,
            contacts[i]->address, contacts[i]->category, contacts[i]->birthday,
            contacts[i]->favorite, contacts[i]->emergency, contacts[i]->callCount);
    }
    fclose(fp);
    printf("Contacts exported to %s\n", EXPORT_FILE);
}

void copyFile(const char *src, const char *dest) {
    FILE *in = fopen(src, "r");
    FILE *out;
    int ch;
    if (in == NULL) {
        printf("Source file not found.\n");
        return;
    }
    out = fopen(dest, "w");
    if (out == NULL) {
        fclose(in);
        printf("Could not create destination file.\n");
        return;
    }
    while ((ch = fgetc(in)) != EOF) {
        fputc(ch, out);
    }
    fclose(in);
    fclose(out);
}

void createBackup(void) {
    FILE *fp = fopen(DATA_FILE, "r");
    if (fp == NULL) {
        printf("No contact data file found to back up.\n");
        return;
    }
    fclose(fp);
    copyFile(DATA_FILE, BACKUP_FILE);
    printf("Backup created: %s\n", BACKUP_FILE);
}

void clearMainMemory(void) {
    int i;
    for (i = 0; i < contactCount; i++) {
        free(contacts[i]);
    }
    free(contacts);
    contacts = NULL;
    contactCount = 0;
    contactCapacity = 0;
    nextId = 1;
    memset(hashTable, 0, sizeof(hashTable));
    freeTrie(trieRoot);
    trieRoot = NULL;
    while (lruHead != NULL) {
        removeLRUNode(lruHead);
    }
}

void restoreBackup(void) {
    FILE *fp = fopen(BACKUP_FILE, "r");
    if (fp == NULL) {
        printf("Backup file not found.\n");
        return;
    }
    fclose(fp);
    copyFile(BACKUP_FILE, DATA_FILE);
    clearMainMemory();
    loadListFromFile(&contacts, &contactCount, &contactCapacity, DATA_FILE, 1);
    rebuildIndexes();
    printf("Backup restored.\n");
}

void runBenchmark(void) {
    const int total = 10000;
    const int queries = 5000;
    const char *targetName;
    const char *targetPhone;
    clock_t start;
    clock_t end;
    double linearMs;
    double trieMs;
    double hashMs;
    int i;
    int q;
    volatile Contact *sink = NULL;
    printf("\n=== BENCHMARK: 10000 contacts ===\n");
    printf("Generating dummy contacts in memory.\n");
    saveAll();
    clearMainMemory();
    for (i = 1; i <= total; i++) {
        Contact *c = createContact();
        c->id = i;
        sprintf(c->name, "Student %c%c%c%c",
            'a' + (i / 17576) % 26, 'a' + (i / 676) % 26,
            'a' + (i / 26) % 26, 'a' + (i % 26));
        sprintf(c->phone, "017%08d", i);
        strcpy(c->email, "bench@edu.bd");
        c->callCount = i % 20;
        addContactToMemory(c);
    }
    nextId = total + 1;
    targetName = contacts[total - 5]->name;
    targetPhone = contacts[total - 5]->phone;
    start = clock();
    for (q = 0; q < queries; q++) {
        for (i = 0; i < contactCount; i++) {
            if (strcmp(contacts[i]->name, targetName) == 0) {
                sink = contacts[i];
            }
        }
    }
    end = clock();
    linearMs = ((double)(end - start) / CLOCKS_PER_SEC) * 1000.0;
    start = clock();
    for (q = 0; q < queries; q++) {
        sink = searchTrieExactSilent(targetName);
    }
    end = clock();
    trieMs = ((double)(end - start) / CLOCKS_PER_SEC) * 1000.0;
    start = clock();
    for (q = 0; q < queries; q++) {
        sink = searchHashByPhone(targetPhone);
    }
    end = clock();
    hashMs = ((double)(end - start) / CLOCKS_PER_SEC) * 1000.0;
    if (sink == NULL) {
        printf("Benchmark target not found.\n");
    }
    printf("Linear Search O(N) : %.3f ms\n", linearMs);
    printf("Trie Search O(L)   : %.3f ms\n", trieMs);
    printf("Hash Search O(1)   : %.3f ms\n", hashMs);
    if (trieMs > 0.0001) {
        printf("Trie is about %.1f times faster than Linear Search.\n", linearMs / trieMs);
    }
    clearMainMemory();
    loadListFromFile(&contacts, &contactCount, &contactCapacity, DATA_FILE, 1);
    rebuildIndexes();
    printf("Restored your original %d contact(s).\n", contactCount);
}

void showMenu(void) {
    printf("\n==========================================\n");
    printf("        PHONEBOOK FINAL (C Project)\n");
    printf("==========================================\n");
    printf("1. Add Contact\n");
    printf("2. View All Contacts\n");
    printf("3. Search by Name (Trie + Fuzzy)\n");
    printf("4. Search by Phone (Hash)\n");
    printf("5. Substring / Last-4 Search (KMP)\n");
    printf("6. Search by Category\n");
    printf("7. Edit Contact\n");
    printf("8. Delete Contact\n");
    printf("9. Undo Delete\n");
    printf("10. Sort Contacts\n");
    printf("11. Show Favorites\n");
    printf("12. Mark / Unmark Favorite\n");
    printf("13. Show Emergency Contacts\n");
    printf("14. Mark / Unmark Emergency\n");
    printf("15. Recently Added\n");
    printf("16. Recently Deleted\n");
    printf("17. Restore Deleted Contact\n");
    printf("18. Permanently Delete Contact\n");
    printf("19. Simulate Call\n");
    printf("20. Top 5 Most Called (Heap)\n");
    printf("21. Recent Calls (LRU)\n");
    printf("22. Find Duplicates\n");
    printf("23. Statistics\n");
    printf("24. Export to CSV\n");
    printf("25. Create Backup\n");
    printf("26. Restore Backup\n");
    printf("27. Benchmark (10000 contacts)\n");
    printf("0. Exit\n");
    printf("------------------------------------------\n");
    printf("Enter your choice: ");
}

int main(void) {
    char choiceStr[10];
    int choice;
    int i;
    for (i = 0; i < HASH_SIZE; i++) {
        hashTable[i] = NULL;
    }
    trieRoot = createTrieNode();
    loadAll();
    rebuildIndexes();
    printf("Welcome to Phonebook Final.\n");
    printf("Loaded %d contact(s).\n", contactCount);
    while (1) {
        showMenu();
        readLine(choiceStr, sizeof(choiceStr));
        choice = atoi(choiceStr);
        switch (choice) {
            case 1: addContact(); break;
            case 2: viewAllContacts(); break;
            case 3: searchByName(); break;
            case 4: searchByPhone(); break;
            case 5: searchSubstringKMP(); break;
            case 6: searchByCategory(); break;
            case 7: editContact(); break;
            case 8: deleteContact(); break;
            case 9: undoDelete(); break;
            case 10: sortContacts(); break;
            case 11: showFavorites(); break;
            case 12: toggleFavorite(); break;
            case 13: showEmergencyContacts(); break;
            case 14: toggleEmergency(); break;
            case 15: viewRecentlyAdded(); break;
            case 16: viewRecentlyDeleted(); break;
            case 17: restoreDeletedContact(); break;
            case 18: permanentlyDeleteContact(); break;
            case 19: simulateCall(); break;
            case 20: showTopFavorites(); break;
            case 21: showRecentCalls(); break;
            case 22: findDuplicates(); break;
            case 23: showStatistics(); break;
            case 24: exportCSV(); break;
            case 25: createBackup(); break;
            case 26: restoreBackup(); break;
            case 27: runBenchmark(); break;
            case 0:
                saveAll();
                printf("Contacts saved. Goodbye.\n");
                freeTrie(trieRoot);
                return 0;
            default:
                printf("Invalid choice. Enter 0-27.\n");
                break;
        }
        printf("\nPress Enter to continue.");
        getchar();
    }
}

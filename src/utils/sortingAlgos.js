// ============================================
//  SORTING ALGORITHMS 
// ============================================

const getMemory = () => window.performance?.memory?.usedJSHeapSize ?? 0;

// ============================================
//  BUBBLE SORT
// ============================================
export const bubbleSort = (array) => {
    const animations = [];
    const auxiliaryArray = [...array];
    const n = auxiliaryArray.length;
    const startTime = performance.now();
    const startMemory = getMemory();

    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            animations.push({ type: 'compare', indices: [j, j + 1] });
            if (auxiliaryArray[j] > auxiliaryArray[j + 1]) {
                const temp = auxiliaryArray[j];
                auxiliaryArray[j] = auxiliaryArray[j + 1];
                auxiliaryArray[j + 1] = temp;
                animations.push({ type: 'swap', indices: [j, j + 1], values: [auxiliaryArray[j], auxiliaryArray[j + 1]] });
            }
        }
    }

    const endTime = performance.now();
    const endMemory = getMemory();
    return {
        animations,
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: window.performance?.memory ? (Math.abs(endMemory - startMemory) / 1024).toFixed(2) : (n * 0.02).toFixed(2)
    };
};

// ============================================
//  SELECTION SORT
// ============================================
export const selectionSort = (array) => {
    const animations = [];
    const auxArray = [...array];
    const n = auxArray.length;
    const startTime = performance.now();
    const startMemory = getMemory();

    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < n; j++) {
            animations.push({ type: 'compare', indices: [j, minIdx] });
            if (auxArray[j] < auxArray[minIdx]) minIdx = j;
        }
        const temp = auxArray[i];
        auxArray[i] = auxArray[minIdx];
        auxArray[minIdx] = temp;
        animations.push({ type: 'swap', indices: [i, minIdx], values: [auxArray[i], auxArray[minIdx]] });
    }

    const endTime = performance.now();
    const endMemory = getMemory();
    return {
        animations,
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: window.performance?.memory ? (Math.abs(endMemory - startMemory) / 1024).toFixed(2) : (n * 0.02).toFixed(2)
    };
};

// ============================================
//  QUICK SORT
// ============================================
export const quickSort = (array) => {
    const animations = [];
    const auxArray = [...array];
    const n = auxArray.length;
    const startTime = performance.now();
    const startMemory = getMemory();

    const partition = (arr, low, high) => {
        const pivot = arr[high];
        let i = low - 1;
        for (let j = low; j < high; j++) {
            animations.push({ type: 'compare', indices: [j, high] });
            if (arr[j] <= pivot) {
                i++;
                const temp = arr[i]; arr[i] = arr[j]; arr[j] = temp;
                if (i !== j) animations.push({ type: 'swap', indices: [i, j], values: [arr[i], arr[j]] });
            }
        }
        const temp = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = temp;
        if (i + 1 !== high) animations.push({ type: 'swap', indices: [i + 1, high], values: [arr[i + 1], arr[high]] });
        return i + 1;
    };

    const sort = (arr, low, high) => {
        if (low < high) {
            const pi = partition(arr, low, high);
            sort(arr, low, pi - 1);
            sort(arr, pi + 1, high);
        }
    };

    sort(auxArray, 0, n - 1);

    const endTime = performance.now();
    const endMemory = getMemory();
    return {
        animations,
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: window.performance?.memory ? (Math.abs(endMemory - startMemory) / 1024).toFixed(2) : (n * 0.02).toFixed(2)
    };
};

// ============================================
//  INSERTION SORT  ← NEW
// ============================================
export const insertionSort = (array) => {
    const animations = [];
    const auxArray = [...array];
    const n = auxArray.length;
    const startTime = performance.now();
    const startMemory = getMemory();

    for (let i = 1; i < n; i++) {
        let j = i;
        while (j > 0) {
            animations.push({ type: 'compare', indices: [j, j - 1] });
            if (auxArray[j] < auxArray[j - 1]) {
                const temp = auxArray[j];
                auxArray[j] = auxArray[j - 1];
                auxArray[j - 1] = temp;
                animations.push({ type: 'swap', indices: [j, j - 1], values: [auxArray[j], auxArray[j - 1]] });
                j--;
            } else {
                break;
            }
        }
    }

    const endTime = performance.now();
    const endMemory = getMemory();
    return {
        animations,
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: window.performance?.memory ? (Math.abs(endMemory - startMemory) / 1024).toFixed(2) : (n * 0.02).toFixed(2)
    };
};
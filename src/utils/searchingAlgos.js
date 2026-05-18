// ============================================
//  SEARCHING ALGORITHMS
// ============================================

// Linear Search
export const linearSearch = (array, target) => {
    const animations = [];
    const startTime = performance.now();
    
    for (let i = 0; i < array.length; i++) {
        animations.push({ index: i, type: 'compare' });
        if (array[i] === target) {
            animations.push({ index: i, type: 'found' });
            break;
        }
    }
    
    const endTime = performance.now();
    return { 
        animations, 
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: "0.01"
    };
};

// Binary Search (Array sorted honi chahiye)
export const binarySearch = (array, target) => {
    const animations = [];
    const startTime = performance.now();
    let left = 0;
    let right = array.length - 1;

    while (left <= right) {
        let mid = Math.floor((left + right) / 2);

        // Range + mid info ek saath push karo
        animations.push({ type: 'range', low: left, high: right, mid });

        if (array[mid] === target) {
            animations.push({ type: 'found', index: mid });
            break;
        }
        if (array[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    const endTime = performance.now();
    return { 
        animations, 
        liveTime: (endTime - startTime).toFixed(4),
        liveSpace: "0.01" 
    };
};
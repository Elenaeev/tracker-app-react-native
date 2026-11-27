export function checkFloat(value) {
    if (!/^\d*[.,]?\d*$/.test(value)) return false;
    return true;
}

export function checkInt(value) {
    if (!/^\d*$/.test(value)) return false;
    return true;
}
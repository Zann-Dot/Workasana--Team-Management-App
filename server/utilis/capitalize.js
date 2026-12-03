function capitalizeFirstLetter(str = "hello jane") {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function capitalizeEach(str) {
    if (!str) return str;
    return str.replace(/\b\w/g, (char) => char.toUpperCase())
}

export { capitalizeFirstLetter, capitalizeEach }
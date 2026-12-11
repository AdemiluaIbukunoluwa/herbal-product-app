const formatPrice = (value) => {
    const price = Number(value);
    return Number.isFinite(price) ? price.toFixed(2) : value;
};

export default formatPrice;

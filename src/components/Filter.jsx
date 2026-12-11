import { useState } from 'react';

const getIngredientName = (ingredient) =>
    typeof ingredient === 'string' ? ingredient : ingredient?.name;

const Filter = ({ products, onApply, onClear }) => {
    const [type, setType] = useState('');
    const [search, setSearch] = useState('');
    const [selectedIngredients, setSelectedIngredients] = useState([]);

    const types = [...new Set(products.map((product) => product.type).filter(Boolean))];
    const ingredients = [...new Set(
        products.flatMap((product) => (product.ingredients || []).map(getIngredientName)).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    const toggleIngredient = (ingredient) => {
        setSelectedIngredients((current) =>
            current.includes(ingredient)
                ? current.filter((value) => value !== ingredient)
                : [...current, ingredient]
        );
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onApply({ type, search, ingredients: selectedIngredients });
    };

    const handleClear = () => {
        setType('');
        setSearch('');
        setSelectedIngredients([]);
        onClear();
    };

    return (
        <form className="mb-6 rounded-lg border border-[#e8e5d8] bg-white p-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[12rem_minmax(12rem,1fr)_auto] lg:items-end">
                <div>
                    <label className="mb-1 block text-sm font-medium text-[#385b3d]" htmlFor="product-type">Type</label>
                    <select
                        className="w-full rounded border border-gray-300 bg-white px-3 py-2"
                        id="product-type"
                        value={type}
                        onChange={(event) => setType(event.target.value)}
                    >
                        <option value="">All types</option>
                        {types.map((productType) => (
                            <option key={productType} value={productType}>{productType}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="mb-1 block text-sm font-medium text-[#385b3d]" htmlFor="product-search">Search</label>
                    <input
                        className="w-full rounded border border-gray-300 px-3 py-2"
                        id="product-search"
                        type="search"
                        placeholder="Search products"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <button className="rounded bg-[#385b3d] px-4 py-2 text-white hover:bg-[#294432]" type="submit">
                        Apply
                    </button>
                    <button className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50" type="button" onClick={handleClear}>
                        Clear
                    </button>
                </div>
            </div>
            {ingredients.length > 0 && (
                <fieldset className="mt-4">
                    <legend className="mb-2 text-sm font-medium text-[#385b3d]">Ingredients</legend>
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {ingredients.map((ingredient) => (
                            <label className="flex items-center gap-2 text-sm text-gray-700" key={ingredient}>
                                <input
                                    checked={selectedIngredients.includes(ingredient)}
                                    onChange={() => toggleIngredient(ingredient)}
                                    type="checkbox"
                                    value={ingredient}
                                />
                                {ingredient}
                            </label>
                        ))}
                    </div>
                </fieldset>
            )}
        </form>
    );
};

export default Filter;

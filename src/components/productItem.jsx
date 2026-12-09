import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';

const ProductItem = ({ product}) => {

    const { id, name, description, price, type } = product;
    return (
        <Link className="product-card" to={`/product/${encodeURIComponent(name)}`}
        state = {{ product }}
        key = {{id}}
        id={id}
        >
            <ProductImage name={name} type={type} />
            <div className="product-details">
                <h3>{name}</h3>
                <p className="product-description">{description}</p>
                <div className="product-footer">
                    <p className="product-price">${price}</p>
                    <span className="cart-button">View details</span>
                </div>
            </div>
        </Link>
    );
};

export default ProductItem;
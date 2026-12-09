import { productImage } from '../utils/productImage';

const ProductImage = ({ name, type, image, variant = 'card' }) => {
    const isDetail = variant === 'detail';

    return (
        <div className={isDetail ? 'product-page-image-wrap' : 'product-image-wrap'}>
            <img className={isDetail ? 'product-page-image' : 'product-image'} src={image || productImage} alt={name} />
            {type && <span className="product-type">{type}</span>}
        </div>
    );
};

export default ProductImage;

import IngredientInfoButton from './IngredientInfoButton';

const IngredientButton = ({
  id,
  step,
  name,
  info,
  ingredientId,
  selected = false,
  disabled = false,
  onClick,
  clickEnabled,
}) => {
  const canSelect = clickEnabled ?? Boolean(onClick);
  const role = step?.role || 'product';
  const className = `ingredient ${role}-option ${canSelect ? 'cursor-pointer' : ''} ${selected ? 'selected' : ''}`;

  return (
    <div id={id} className="ingredient-wrapper p-2" style={{ position: 'relative' }}>
      {canSelect ? (
        <button
          type="button"
          value={name}
          className={className}
          disabled={disabled}
          onClick={onClick}
        >
          {name}
        </button>
      ) : (
        <span className={className} aria-disabled="true">{name}</span>
      )}
      <IngredientInfoButton name={name} info={info} ingredientId={ingredientId} />
    </div>
  );
};

export default IngredientButton;
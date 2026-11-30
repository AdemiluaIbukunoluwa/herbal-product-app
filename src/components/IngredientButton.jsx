import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const IngredientButton = ({ id, step, name, info, selected, disabled, onClick }) => {
  const [infoOpen, setInfoOpen] = useState(false);
  const { tags, key_compounds, benefits, precautions } = info || {};

  // stopPropagation keeps the info click from also toggling the ingredient
  const openInfo = (e) => {
    e.stopPropagation();
    setInfoOpen(true);
  };

  return (
    <div id={id} className="ingredient-wrapper p-2" style={{ position: 'relative' }}>
    <button
      type="button"
      value={name}
      className={`ingredient ${step.role}-option cursor-pointer ${selected ? 'selected' : ''}`}
      disabled={disabled}
      onClick={onClick}
    >
      {name}
      <span className="info-button" onClick={openInfo}>
        &#128712;
      </span>
    </button>
    <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
      <DialogTitle className='text-center'>{name}</DialogTitle>
      <DialogContent>
        <DialogContentText component="div">
          {tags && <p><strong>Used For:</strong> {tags.join(', ')}</p>}
          {key_compounds && <p><strong>Key Compounds:</strong> {key_compounds.join(', ')}</p>}
          {benefits && <p><strong>Benefits:</strong> {benefits.join(', ')}</p>}
          {precautions && <p><strong>Precautions:</strong> {precautions.join(', ')}</p>}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setInfoOpen(false)}>Close</Button>
      </DialogActions>
    </Dialog>
    </div>
  );
};

export default IngredientButton;
import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { getIngredientInfo } from '../api/ingredients';

const formatInfo = (value) => Array.isArray(value) ? value.join(', ') : value;
const hasInfoFields = (value) =>
    [value?.tags, value?.key_compounds, value?.benefits, value?.precautions].some((field) =>
        Array.isArray(field) ? field.length > 0 : Boolean(field)
    );

const IngredientInfoButton = ({ name, info, ingredientId }) => {
    const [infoOpen, setInfoOpen] = useState(false);
    const [resolvedInfo, setResolvedInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');
    const ingredientInfo = hasInfoFields(info) ? info : resolvedInfo || info;
    const { tags, key_compounds, benefits, precautions } = ingredientInfo || {};
    const hasInfo = hasInfoFields(ingredientInfo);

    const openInfo = async () => {
        setInfoOpen(true);
        setLoadError('');
        if (hasInfo || !ingredientId) return;

        setLoading(true);
        try {
            const result = await getIngredientInfo(ingredientId);
            setResolvedInfo(result.ingredient || result);
        } catch (error) {
            console.error(`Could not load information for ingredient ${name}:`, error);
            setLoadError('Could not load ingredient information.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                type="button"
                className="info-button"
                aria-label={`Information about ${name}`}
                title={`Information about ${name}`}
                onClick={openInfo}
            >
                &#128712;
            </button>
            <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
                <DialogTitle className="text-center">{ingredientInfo?.name || name}</DialogTitle>
                <DialogContent>
                    <DialogContentText component="div">
                        {loading && <p role="status">Loading ingredient information...</p>}
                        {loadError && <p role="alert">{loadError}</p>}
                        {tags && <p><strong>Used For:</strong> {formatInfo(tags)}</p>}
                        {key_compounds && <p><strong>Key Compounds:</strong> {formatInfo(key_compounds)}</p>}
                        {benefits && <p><strong>Benefits:</strong> {formatInfo(benefits)}</p>}
                        {precautions && <p><strong>Precautions:</strong> {formatInfo(precautions)}</p>}
                        {!hasInfo && !loading && !loadError && (
                            <p>Additional information is not available.</p>
                        )}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInfoOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default IngredientInfoButton;

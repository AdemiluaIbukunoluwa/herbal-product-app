import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const PopUp = ({
    message,
    onClose,
    onCancel,
    onConfirm,
    confirmText = 'Delete',
    cancelText = 'Cancel',
}) => {
    const handleClose = onClose || onCancel;

    return (
        <Dialog open onClose={handleClose} maxWidth="xs" fullWidth>
            <DialogTitle>Confirm action</DialogTitle>
            <DialogContent>
                <DialogContentText>{message}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} variant="outlined" sx={{ textTransform: 'none' }}>
                    {cancelText}
                </Button>
                <Button onClick={onConfirm} variant="contained" color="error" sx={{ textTransform: 'none' }}>
                    {confirmText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PopUp;

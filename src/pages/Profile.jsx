import { useNavigate } from 'react-router-dom';
import {deleteUser} from '../api/user';

const Profile = () => { 
    const navigate = useNavigate();
    const logOutHandler = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    const deleteAccountHandler = async () => {
        try {
            await deleteUser();
        } catch (error) {
            console.error("Error deleting account:", error);
        }
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="profile-page">
            Profile Page

            <button onClick={logOutHandler}>Logout</button>
            <button className="delete-button px-4 py-1 bg-red-600 w-1/2" onClick={deleteAccountHandler}>Delete My Account</button>
        </div>
    )

}

export default Profile;
import { useNavigate } from 'react-router-dom';
import {deleteUser} from '../api/user';
import { useState } from 'react';
import PopUp from '../components/PopUp';
import '../styles/profile.css';
import Orders from './Orders';

const Profile = () => { 
    const [showPopup, setShowPopup] = useState(false);
    const navigate = useNavigate();
    const logOutHandler = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    const deleteAccountHandler = async () => {
        setShowPopup(true);
    };

    const confirmDeleteHandler = async () => {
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
            <h1>Your Profile</h1>
            <div className="profile-content">
            <h2>Welcome, {JSON.parse(localStorage.getItem('user'))?.name}</h2>
            <p className="font-bold text-lg">Previous Orders</p>
            <div className="text-gray-400 ">
                Your previous orders will be displayed here.
                <Orders /> 
            </div>
            <div className="profile-buttons"    >
            <button onClick={logOutHandler} className="px-4 py-3 bg-[#bd713a]  w-1/4 rounded-lg">Logout</button>
            <button className="delete-button px-4 py-3 bg-red-600 w-1/4 rounded-lg" onClick={deleteAccountHandler}>Delete My Account</button>
            {showPopup && (
                <PopUp
                    message="Are you sure you want to delete your account?"
                    onClose={() => {
                        setShowPopup(false)
                    }}
                    onConfirm={confirmDeleteHandler}
                    confirmText="Confirm"
                    confirmClass="border border-black bg-red-600 px-6 py-2 text-white transition hover:bg-white hover:text-black"
                />
            )}
            </div>
            </div>
        </div>
    )

}

export default Profile;
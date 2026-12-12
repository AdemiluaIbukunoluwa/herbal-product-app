import { NavLink, Outlet } from "react-router-dom";

const AdminPortal = () => {
    return (
        <main className="mx-auto max-w-6xl px-4 py-8">
            <h1 className="mb-6 text-3xl font-bold text-[#385b3d]">Admin Portal</h1>
            <nav aria-label="Admin sections" className="admin-portal-nav mb-6 flex gap-6">
                    <NavLink
                        to="orders"
                        className={({ isActive }) => `border-b-2 px-1 pb-3 text-sm font-medium ${isActive ? 'border-[#385b3d] text-[#385b3d]' : 'border-transparent text-gray-600 hover:text-[#385b3d]'}`}
                    >
                        Manage Orders
                    </NavLink>
                    <NavLink
                        to="stock"
                        className={({ isActive }) => `border-b-2 px-1 pb-3 text-sm font-medium ${isActive ? 'border-[#385b3d] text-[#385b3d]' : 'border-transparent text-gray-600 hover:text-[#385b3d]'}`}
                    >
                        Manage Stock
                    </NavLink>
            </nav>
            <section>
                <Outlet />
            </section>
        </main>
    );
};

export default AdminPortal;
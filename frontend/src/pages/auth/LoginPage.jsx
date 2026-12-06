export default function LoginPage() {
    return (
        <div className="flex flex-row items-center justify-center min-h-screen bg-gray-100">
            <div>
                <h2 className="text-2xl font-bold mb-4">Login</h2>
            </div>
            <div>
                <form action="/api/auth/login" method="POST">
                    <h2 className="text-lg font-semibold mb-2 text-gray-700">Email or Username</h2>
                    <input type="text" name="username" placeholder="Username" className="border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <h2 className="text-lg font-semibold mb-2 text-gray-700">Password</h2>
                    <input type="password" name="password" placeholder="Password" className="border border-gray-300 rounded py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="submit" className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                        Sign in
                    </button>
                </form>
            </div>
        </div>
    );
}
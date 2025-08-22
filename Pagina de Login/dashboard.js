document.addEventListener('DOMContentLoaded', () => {
    const dashboardUsernameSpan = document.getElementById('dashboard-username');
    const dashboardEmailSpan = document.getElementById('dashboard-email');
    function getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    }
    function getAuthToken() {
        return localStorage.getItem('authToken');
    }
    function isAuthenticated() {
        return getAuthToken() !== null;
    }
    function getLoggedInUser() {
        const token = getAuthToken();
        if (!token) return null;
        try {
            const decoded = atob(token);
            const [username] = decoded.split(':');
            const users = getUsers();
            return users.find(u => u.username === username);
        } catch (e) {
            console.error("Erro ao decodificar token:", e);
            return null;
        }
    }
    // Corrigido: redireciona para index se NÃO estiver autenticado
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }
    const loggedInUser = getLoggedInUser();
    if (loggedInUser) {
        dashboardUsernameSpan.textContent = loggedInUser.username;
        dashboardEmailSpan.textContent = loggedInUser.email;
    } else {
        localStorage.removeItem('authToken');
        window.location.href = 'index.html';
    }
});
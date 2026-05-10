// auth.js

const currentUser = localStorage.getItem('currentUser');

// 1. Authentication Check
function checkAuth() {
    if (!currentUser && !window.location.href.includes('login') && !window.location.href.includes('register')) {
        window.location.href = 'login.html';
    }
}

// 2. Get Specific User's Profile Data
function getUserProfile() {
    const data = localStorage.getItem(`profile_${currentUser}`);
    if (data) return JSON.parse(data);
    
    return { name: 'Traveler', email: '', phone: currentUser, country: 'India', currency: 'INR', symbol: '₹' };
}

// 3. Save Specific User's Profile Data
function saveUserProfile(name, email, country, currency) {
    const symbols = { 
        'INR': '₹', 'USD': '$', 'EUR': '€', 'GBP': '£', 
        'JPY': '¥', 'CNY': '¥', 'TRY': '₺', 'MXN': '$', 'THB': '฿' 
    };
    
    const symbol = symbols[currency] || '$';
    const profile = { name, email, phone: currentUser, country, currency, symbol };
    localStorage.setItem(`profile_${currentUser}`, JSON.stringify(profile));
    alert("Profile Updated Successfully!");
}

// 4. Logout
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// 5. Handle Registration
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const phone = document.getElementById('regPhone').value;
        const pass = document.getElementById('regPass').value;
        const passConfirm = document.getElementById('regPassConfirm').value;

        // Ensure passwords match
        if(pass !== passConfirm) {
            alert('Passwords do not match. Please try again.');
            return;
        }

        if (localStorage.getItem(phone)) {
            alert('This phone number is already registered!');
        } else {
            // Save login credentials
            localStorage.setItem(phone, pass);
            localStorage.setItem(`trips_${phone}`, JSON.stringify([])); 
            
            // Auto-create the profile using the Full Name entered
            const initialProfile = { name: name, email: '', phone: phone, country: 'India', currency: 'INR', symbol: '₹' };
            localStorage.setItem(`profile_${phone}`, JSON.stringify(initialProfile));

            alert('Registration Successful! Please login.'); 
            window.location.href = 'login.html';
        }
    });
}

// 6. Handle Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = document.getElementById('loginPhone').value;
        const pass = document.getElementById('loginPass').value;
        
        if (localStorage.getItem(phone) === pass) {
            localStorage.setItem('currentUser', phone);
            window.location.href = 'home.html';
        } else { 
            alert('Invalid Phone Number or Password!'); 
        }
    });
}
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider, 
    onAuthStateChanged, 
    signOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    RecaptchaVerifier,
    signInWithPhoneNumber
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';

// --- Configuração ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let confirmationResult = null;
let recaptchaVerifier = null;

// --- Gestão de Interface de Auth ---
window.toggleAuth = (method) => {
    document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));
    document.getElementById(`form-${method}`).classList.remove('hidden');
    
    ['google', 'email', 'phone'].forEach(m => {
        const btn = document.getElementById(`tab-${m}`);
        btn.classList.toggle('active', m === method);
    });
};

// --- Funções de Autenticação ---

// 1. Google
document.getElementById('btn-google').onclick = async () => {
    const provider = new GoogleAuthProvider();
    try {
        await signInWithPopup(auth, provider);
    } catch (err) {
        showToast("Erro Google: " + err.message);
    }
};

// 2. Email & Password
document.getElementById('btn-login-email').onclick = async () => {
    const email = document.getElementById('inp-email').value;
    const pass = document.getElementById('inp-pass').value;
    try {
        await signInWithEmailAndPassword(auth, email, pass);
    } catch (err) {
        showToast("Falha no Login: " + err.message);
    }
};

document.getElementById('btn-reg-email').onclick = async () => {
    const email = document.getElementById('inp-email').value;
    const pass = document.getElementById('inp-pass').value;
    try {
        await createUserWithEmailAndPassword(auth, email, pass);
        showToast("Conta criada!", "bg-emerald-500");
    } catch (err) {
        showToast("Erro no Registo: " + err.message);
    }
};

// 3. Telefone (SMS)
const initRecaptcha = () => {
    if (!recaptchaVerifier) {
        recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { 'size': 'invisible' });
    }
};

document.getElementById('btn-send-sms').onclick = async () => {
    const phone = document.getElementById('inp-phone').value;
    if (!phone.includes('+')) return showToast("Use o prefixo (ex: +351)");
    
    initRecaptcha();
    try {
        confirmationResult = await signInWithPhoneNumber(auth, phone, recaptchaVerifier);
        document.getElementById('step-phone').classList.add('hidden');
        document.getElementById('step-otp').classList.remove('hidden');
        showToast("SMS enviado!", "bg-blue-500");
    } catch (err) {
        showToast("Erro SMS: " + err.message);
    }
};

document.getElementById('btn-verify-otp').onclick = async () => {
    const code = document.getElementById('inp-otp').value;
    try {
        await confirmationResult.confirm(code);
    } catch (err) {
        showToast("Código Inválido");
    }
};

// --- Estado Global ---
onAuthStateChanged(auth, (user) => {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    
    if (user) {
        loginScreen.classList.add('hidden');
        appShell.classList.remove('hidden');
        document.getElementById('display-user').textContent = user.displayName || user.email || user.phoneNumber;
        lucide.createIcons();
    } else {
        loginScreen.classList.remove('hidden');
        appShell.classList.add('hidden');
    }
});

<a href="dashboard.html">🤖</a>

document.getElementById('btn-logout').onclick = () => signOut(auth);

// --- Auxiliares ---
function showToast(msg, color = "bg-red-500") {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast-visible ${color}`;
    setTimeout(() => t.className = 'toast-hidden', 4000);
}


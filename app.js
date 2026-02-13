import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-storage.js';
import { getFirestore, collection, addDoc, doc, setDoc, getDocs, query, where, Timestamp, getDoc } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js';

// --- Firebase Configuration ---
// TODO: Replace with your Firebase project's configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// --- Initialize Firebase ---
let app, db, storage;
try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  storage = getStorage(app);
  console.log("Firebase initialized successfully");
} catch (e) {
  console.error("Firebase initialization failed. Please check your configuration.", e);
  showToast("Error: Could not connect to Firebase. Please check your configuration.", 'error');
}

// --- DOM Elements ---
const fileUploadContainer = document.getElementById('file-upload-container');
const addFileBtn = document.getElementById('add-file-btn');
const generateReportBtn = document.getElementById('generate-report-btn');
const briefContent = document.getElementById('brief-content');
const exportBtn = document.getElementById('export-btn');
const toast = document.getElementById('toast');

// --- Event Listeners ---
addFileBtn.addEventListener('click', () => {
  if (fileUploadContainer.children.length < 4) {
    const newInput = document.createElement('input');
    newInput.type = 'file';
    newInput.className = 'file-upload';
    newInput.accept = '.pdf';
    newInput.setAttribute('aria-label', `Document upload ${fileUploadContainer.children.length + 1}`);
    fileUploadContainer.appendChild(newInput);
  } else {
    showToast("You can upload a maximum of 4 documents.");
  }
});

generateReportBtn.addEventListener('click', handleGenerateReport);
exportBtn.addEventListener('click', handleExport);

// --- Core Functions ---

function getCompanyNameFromFile(fileName) {
    // Extract the part of the filename before the first hyphen, or the full name if no hyphen.
    return fileName.split('-')[0] || fileName.split('.')[0];
}

async function getOrCreateCompany(companyName) {
    const companiesRef = collection(db, 'companies');
    const q = query(companiesRef, where("name", "==", companyName));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        // Company exists, return its ID
        return querySnapshot.docs[0].id;
    } else {
        // Company doesn't exist, create it
        const docRef = await addDoc(companiesRef, { name: companyName });
        showToast(`New company '${companyName}' created.`);
        return docRef.id;
    }
}

async function handleGenerateReport() {
  const fileInputs = document.querySelectorAll('.file-upload');
  const filesToUpload = Array.from(fileInputs).map(input => input.files[0]).filter(file => file);

  if (filesToUpload.length === 0) {
    showToast("Please select at least one document to upload.", 'error');
    return;
  }

  const firstFileName = filesToUpload[0].name;
  const companyName = getCompanyNameFromFile(firstFileName);
  if (!companyName) {
      showToast("Could not determine company name from the first file.", "error");
      return;
  }

  showToast(`Identified company: ${companyName}. Uploading documents...`, 'info');

  try {
    const companyId = await getOrCreateCompany(companyName);

    // 1. Upload files to Firebase Storage
    const uploadPromises = filesToUpload.map(file => {
      const storageRef = ref(storage, `documents/${companyId}/${file.name}`);
      return uploadBytes(storageRef, file).then(snapshot => getDownloadURL(snapshot.ref));
    });

    const downloadURLs = await Promise.all(uploadPromises);

    // 2. Save document metadata to Firestore
    const docPromises = downloadURLs.map((url, index) => {
        const file = filesToUpload[index];
        const docData = {
            name: file.name,
            type: file.type,
            size: file.size,
            uploadDate: Timestamp.now(),
            storageUrl: url,
            companyId: companyId
        };
        return addDoc(collection(db, `companies/${companyId}/documents`), docData);
    });

    await Promise.all(docPromises);

    showToast("Upload complete! Starting analysis...", 'success');

    // 3. TODO: Trigger Cloud Function for analysis

    // 4. MOCKUP: Render a sample brief
    renderMockBrief(companyName);

  } catch (error) {
    console.error("Error during report generation: ", error);
    showToast("Error during report generation. See console for details.", 'error');
  }
}

function renderMockBrief(companyName) {
  briefContent.innerHTML = `
    <section id="snapshot" class="brief-section">
      <h2 class="brief-section__title">Snapshot for ${companyName}</h2>
      <div id="snapshot-content">
        <p><strong>CEO:</strong> [DATA NOT AVAILABLE]</p>
        <p><strong>Market Cap:</strong> [DATA NOT AVAILABLE]</p>
        <p><strong>Analyst Consensus:</strong> <span class="inference">[INFERENCE]</span> Hold</p>
      </div>
    </section>
    <section id="financial-trends" class="brief-section">
      <h2 class="brief-section__title">Financial Trends</h2>
      <div id="financial-trends-content">
        <table>
          <thead><tr><th>Metric</th><th>Q1 2023</th><th>Q2 2023</th><th>Q3 2023</th></tr></thead>
          <tbody>
            <tr><td>Revenue</td><td>[DATA NOT AVAILABLE]</td><td>[DATA NOT AVAILABLE]</td><td>[DATA NOT AVAILABLE]</td></tr>
            <tr><td>EBITDA</td><td>[DATA NOT AVAILABLE]</td><td>[DATA NOT AVAILABLE]</td><td>[DATA NOT AVAILABLE]</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <section id="guidance-vs-actuals" class="brief-section">
        <h2 class="brief-section__title">Guidance vs Actuals</h2>
        <p>[DATA NOT AVAILABLE]</p>
    </section>
    <section id="current-guidance" class="brief-section">
        <h2 class="brief-section__title">Current Guidance</h2>
        <p>[DATA NOT AVAILABLE]</p>
    </section>
    <section id="management-signals" class="brief-section">
        <h2 class="brief-section__title">Management Signals</h2>
        <p><span class="inference">[INFERENCE]</span> Management expressed caution on supply chain pressures.</p>
    </section>
    <section id="questions-to-probe" class="brief-section">
        <h2 class="brief-section__title">Questions to Probe</h2>
        <ul>
            <li>What is the updated timeline for new product launches?</li>
            <li>Can you provide more color on the competitive landscape in Europe?</li>
        </ul>
    </section>
  `;
}

function handleExport() {
  showToast("Export functionality not yet implemented.");
  window.print();
}

function showToast(message, type = 'info') {
  toast.textContent = message;
  toast.className = `toast toast--${type} toast--visible`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 4000);
}

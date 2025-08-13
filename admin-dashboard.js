import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, update } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBHRob51cCRs_5lfd8TABi_GwJu2ry0-pw",
  authDomain: "license-data-5efe4.firebaseapp.com",
  databaseURL: "https://license-data-5efe4-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "license-data-5efe4",
  storageBucket: "license-data-5efe4.firebasestorage.app",
  messagingSenderId: "238768267077",
  appId: "1:238768267077:web:df53282d6764222cac282c"
};
const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

/**
 * Business License Admin Dashboard JavaScript
 * Handles all interactive functionality including modal, filtering, pagination
 */

// ==========================================================================
// Sample Data and Configuration
// ==========================================================================

let SAMPLE_APPLICATIONS = [];
const applicationsRef = ref(db, "applications");
onValue(applicationsRef, (snapshot) => {
    console.log("Firebase snapshot value:", snapshot.val());
    SAMPLE_APPLICATIONS = [];
    snapshot.forEach(childSnapshot => {
        const appData = childSnapshot.val();
        const key = childSnapshot.key;
        console.log("App child key:", key);
        console.log("App data:", appData);
        SAMPLE_APPLICATIONS.push({
            firebaseKey: key,
            id: appData.id || "N/A",
            applicantName: appData.applicantName || "N/A",
            businessType: appData.businessType || "N/A",
            submissionDate: appData.submissionDate || new Date().toISOString().split('T')[0],
            status: appData.status || "pending",
            businessName: appData.businessName || "",
            address: appData.address || "",
            phone: appData.phone || "",
            email: appData.email || "",
            licenseType: appData.licenseType || "",
            businessDescription: appData.businessDescription || "",
            employeeCount: appData.employeeCount || 0,
            documents: appData.documents || []
        });
    });
    if (dashboard) {
        dashboard.currentApplications = [...SAMPLE_APPLICATIONS];
        dashboard.filteredApplications = [...SAMPLE_APPLICATIONS];
        dashboard.renderApplications();
    }
});


// ==========================================================================
// Application State Management
// ==========================================================================

class AdminDashboard {
    constructor() {
        this.currentApplications = [...SAMPLE_APPLICATIONS];
        this.filteredApplications = [...SAMPLE_APPLICATIONS];
        this.currentSection = 'pending';
        this.currentPage = 1;
        this.itemsPerPage = 5;
        this.searchTerm = '';
        this.statusFilter = '';
        this.businessTypeFilter = '';
        
        this.init();
    }
    
    init() {
        this.bindEventListeners();
        this.updateSection('pending');
        this.renderApplications();
    }
    
    // ==========================================================================
    // Event Listeners
    // ==========================================================================
    
    bindEventListeners() {
        // Profile dropdown
        document.getElementById('profileButton').addEventListener('click', this.toggleProfileDropdown.bind(this));
        
        // Mobile menu toggle
        document.getElementById('mobileMenuToggle').addEventListener('click', this.toggleMobileMenu.bind(this));
        
        // Sidebar navigation
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.dataset.section;
                this.updateSection(section);
            });
        });
        
        // Search and filters
        document.getElementById('searchInput').addEventListener('input', this.handleSearch.bind(this));
        document.getElementById('statusFilter').addEventListener('change', this.handleStatusFilter.bind(this));
        document.getElementById('businessTypeFilter').addEventListener('change', this.handleBusinessTypeFilter.bind(this));
        
        // Pagination
        document.getElementById('prevBtn').addEventListener('click', this.previousPage.bind(this));
        document.getElementById('nextBtn').addEventListener('click', this.nextPage.bind(this));
        
        // Modal
        document.getElementById('modalOverlay').addEventListener('click', this.closeModal.bind(this));
        document.getElementById('modalClose').addEventListener('click', this.closeModal.bind(this));
        document.getElementById('modalApprove').addEventListener('click', () => this.handleModalAction('approve'));
        document.getElementById('modalReject').addEventListener('click', () => this.handleModalAction('reject'));
        
        // Prevent modal close when clicking inside modal
        document.querySelector('.modal').addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.profile-dropdown')) {
                document.querySelector('.profile-dropdown').classList.remove('active');
            }
            if (!e.target.closest('.sidebar') && !e.target.closest('.mobile-menu-toggle')) {
                document.querySelector('.sidebar').classList.remove('active');
            }
        });
    }
    
    // ==========================================================================
    // UI State Management
    // ==========================================================================
    
    toggleProfileDropdown() {
        document.querySelector('.profile-dropdown').classList.toggle('active');
    }
    
    toggleMobileMenu() {
        document.querySelector('.sidebar').classList.toggle('active');
    }
    
    updateSection(section) {
        this.currentSection = section;
        this.currentPage = 1;
        
        // Update sidebar active state
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        // Update content title
        const titles = {
            pending: 'Pending Applications',
            approved: 'Approved Applications',
            rejected: 'Rejected Applications',
            reports: 'Reports & Analytics'
        };
        document.getElementById('contentTitle').textContent = titles[section];
        
        // Filter applications by section
        this.filterApplicationsBySection();
        this.applyFilters();
        this.renderApplications();
        
        // Close mobile menu
        document.querySelector('.sidebar').classList.remove('active');
    }
    
    filterApplicationsBySection() {
        if (this.currentSection === 'reports') {
            this.currentApplications = [];
        } else {
            this.currentApplications = SAMPLE_APPLICATIONS.filter(app => app.status === this.currentSection);
        }
    }
    
    // ==========================================================================
    // Search and Filter Logic
    // ==========================================================================
    
    handleSearch(e) {
        this.searchTerm = e.target.value.toLowerCase();
        this.currentPage = 1;
        this.applyFilters();
        this.renderApplications();
    }
    
    handleStatusFilter(e) {
        this.statusFilter = e.target.value;
        this.currentPage = 1;
        this.applyFilters();
        this.renderApplications();
    }
    
    handleBusinessTypeFilter(e) {
        this.businessTypeFilter = e.target.value.toLowerCase();
        this.currentPage = 1;
        this.applyFilters();
        this.renderApplications();
    }
    
    applyFilters() {
        this.filteredApplications = this.currentApplications.filter(app => {
            const matchesSearch = !this.searchTerm || 
                app.applicantName.toLowerCase().includes(this.searchTerm) ||
                app.businessName.toLowerCase().includes(this.searchTerm) ||
                app.id.toLowerCase().includes(this.searchTerm);
            
            const matchesStatus = !this.statusFilter || app.status === this.statusFilter;
            
            const matchesBusinessType = !this.businessTypeFilter || 
                app.businessType.toLowerCase().includes(this.businessTypeFilter);
            
            return matchesSearch && matchesStatus && matchesBusinessType;
        });
    }
    
    // ==========================================================================
    // Table Rendering
    // ==========================================================================
    
    renderApplications() {
        if (this.currentSection === 'reports') {
            this.renderReports();
            return;
        }

        const tableBody = document.getElementById('tableBody');
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const applicationsToShow = this.filteredApplications.slice(startIndex, endIndex);

        tableBody.innerHTML = '';

        if (applicationsToShow.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 1rem;">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                                <path d="M16 16L12 12L8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                <path d="M8 16L12 12L16 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            <p>No applications found matching your criteria</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            applicationsToShow.forEach(app => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${app.id}</strong></td>
                    <td>${app.applicantName}</td>
                    <td>${app.businessType}</td>
                    <td>${this.formatDate(app.submissionDate)}</td>
                    <td>${this.renderStatusBadge(app.status)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-outline btn-sm" onclick="dashboard.viewApplication('${app.firebaseKey}')">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2"/>
                                    <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                                </svg>
                                View Details
                            </button>
                            ${this.renderActionButtons(app.status, app.firebaseKey)}
                        </div>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        }

        this.updatePagination();
    }
    
    renderStatusBadge(status) {
        const statusConfig = {
            pending: { class: 'status-pending', text: 'Pending' },
            approved: { class: 'status-approved', text: 'Approved' },
            rejected: { class: 'status-rejected', text: 'Rejected' }
        };
        
        const config = statusConfig[status];
        return `
            <span class="status-badge ${config.class}">
                <span class="status-dot"></span>
                ${config.text}
            </span>
        `;
    }
    
    renderActionButtons(status, firebaseKey) {
        if (status === 'pending') {
            return `
                <button class="btn btn-primary btn-sm" onclick="dashboard.approveApplication('${firebaseKey}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    Approve
                </button>
                <button class="btn btn-danger btn-sm" onclick="dashboard.rejectApplication('${firebaseKey}')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                        <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" stroke-width="2"/>
                        <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    Reject
                </button>
            `;
        }
        return '';
    }
    
    renderReports() {
        const tableBody = document.getElementById('tableBody');
        const totalApplications = SAMPLE_APPLICATIONS.length;
        const pendingCount = SAMPLE_APPLICATIONS.filter(app => app.status === 'pending').length;
        const approvedCount = SAMPLE_APPLICATIONS.filter(app => app.status === 'approved').length;
        const rejectedCount = SAMPLE_APPLICATIONS.filter(app => app.status === 'rejected').length;
        
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 2rem;">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
                        <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%); color: white; padding: 1.5rem; border-radius: 12px; text-align: center;">
                            <h3 style="font-size: 2rem; margin: 0 0 0.5rem 0;">${totalApplications}</h3>
                            <p style="margin: 0; opacity: 0.9;">Total Applications</p>
                        </div>
                        <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 1.5rem; border-radius: 12px; text-align: center;">
                            <h3 style="font-size: 2rem; margin: 0 0 0.5rem 0;">${pendingCount}</h3>
                            <p style="margin: 0; opacity: 0.9;">Pending Review</p>
                        </div>
                        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 1.5rem; border-radius: 12px; text-align: center;">
                            <h3 style="font-size: 2rem; margin: 0 0 0.5rem 0;">${approvedCount}</h3>
                            <p style="margin: 0; opacity: 0.9;">Approved</p>
                        </div>
                        <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 1.5rem; border-radius: 12px; text-align: center;">
                            <h3 style="font-size: 2rem; margin: 0 0 0.5rem 0;">${rejectedCount}</h3>
                            <p style="margin: 0; opacity: 0.9;">Rejected</p>
                        </div>
                    </div>
                    <div style="margin-top: 2rem; padding: 1.5rem; background: #f8fafc; border-radius: 8px;">
                        <h4 style="margin: 0 0 1rem 0; color: #1e293b;">Recent Activity</h4>
                        <p style="color: #64748b; margin: 0;">Advanced reporting features will be available in the full system implementation.</p>
                    </div>
                </td>
            </tr>
        `;
        
        // Hide pagination for reports
        document.querySelector('.pagination-container').style.display = 'none';
    }
    
    // ==========================================================================
    // Pagination Logic
    // ==========================================================================
    
    updatePagination() {
        if (this.currentSection === 'reports') {
            document.querySelector('.pagination-container').style.display = 'none';
            return;
        }
        
        document.querySelector('.pagination-container').style.display = 'flex';
        
        const totalPages = Math.ceil(this.filteredApplications.length / this.itemsPerPage);
        const startItem = (this.currentPage - 1) * this.itemsPerPage + 1;
        const endItem = Math.min(this.currentPage * this.itemsPerPage, this.filteredApplications.length);
        
        // Update pagination info
        document.getElementById('paginationInfo').textContent = 
            `Showing ${startItem}-${endItem} of ${this.filteredApplications.length} applications`;
        
        // Update pagination buttons
        document.getElementById('prevBtn').disabled = this.currentPage === 1;
        document.getElementById('nextBtn').disabled = this.currentPage === totalPages || totalPages === 0;
        
        // Update page numbers
        this.renderPageNumbers(totalPages);
    }
    
    renderPageNumbers(totalPages) {
        const paginationNumbers = document.getElementById('paginationNumbers');
        paginationNumbers.innerHTML = '';
        
        const maxVisible = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            const pageButton = document.createElement('button');
            pageButton.className = `page-number ${i === this.currentPage ? 'active' : ''}`;
            pageButton.textContent = i;
            pageButton.addEventListener('click', () => this.goToPage(i));
            paginationNumbers.appendChild(pageButton);
        }
    }
    
    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderApplications();
        }
    }
    
    nextPage() {
        const totalPages = Math.ceil(this.filteredApplications.length / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderApplications();
        }
    }
    
    goToPage(page) {
        this.currentPage = page;
        this.renderApplications();
    }
    
    // ==========================================================================
    // Modal Management
    // ==========================================================================
    
    viewApplication(firebaseKey) {
        const application = SAMPLE_APPLICATIONS.find(app => app.firebaseKey === firebaseKey);
        if (!application) return;
        
        document.getElementById('modalTitle').textContent = `Application Details - ${application.id}`;
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <div class="application-details">
                <div class="detail-section">
                    <h4 class="section-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Applicant Information
                    </h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="detail-label">Applicant Name</span>
                            <span class="detail-value">${application.applicantName}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Email Address</span>
                            <span class="detail-value">${application.email}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Phone Number</span>
                            <span class="detail-value">${application.phone}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Application ID</span>
                            <span class="detail-value">${application.id}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4 class="section-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 10C21 17 12 23 12 23S3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.3639 3.63604C19.0516 4.32387 21 7.61305 21 10Z" stroke="currentColor" stroke-width="2"/>
                            <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Business Information
                    </h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="detail-label">Business Name</span>
                            <span class="detail-value">${application.businessName}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Business Type</span>
                            <span class="detail-value">${application.businessType}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">License Type</span>
                            <span class="detail-value">${application.licenseType}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Employee Count</span>
                            <span class="detail-value">${application.employeeCount} employees</span>
                        </div>
                        <div class="detail-item" style="grid-column: 1 / -1;">
                            <span class="detail-label">Business Address</span>
                            <span class="detail-value">${application.address}</span>
                        </div>
                        <div class="detail-item" style="grid-column: 1 / -1;">
                            <span class="detail-label">Business Description</span>
                            <span class="detail-value">${application.businessDescription}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4 class="section-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/>
                            <polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Submitted Documents
                    </h4>
                    <div class="document-list">
                        ${application.documents.map(doc => `
                            <div class="document-item">
                                <div class="document-info">
                                    <div class="document-icon">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" stroke-width="2"/>
                                            <polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2"/>
                                        </svg>
                                    </div>
                                    <div class="document-details">
                                        <h4>${doc.name}</h4>
                                        <p>${doc.size} • PDF Document</p>
                                    </div>
                                </div>
                                <div class="document-actions">
                                    <button class="btn btn-outline btn-sm" onclick="dashboard.previewDocument('${doc.name}')">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" stroke-width="2"/>
                                            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                                        </svg>
                                        Preview
                                    </button>
                                    <button class="btn btn-outline btn-sm" onclick="dashboard.downloadDocument('${doc.name}')">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" stroke-width="2"/>
                                            <polyline points="7,10 12,15 17,10" stroke="currentColor" stroke-width="2"/>
                                            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" stroke-width="2"/>
                                        </svg>
                                        Download
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4 class="section-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                            <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2"/>
                        </svg>
                        Application Status
                    </h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <span class="detail-label">Current Status</span>
                            <span class="detail-value">${this.renderStatusBadge(application.status)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Submission Date</span>
                            <span class="detail-value">${this.formatDate(application.submissionDate)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Set current application for modal actions
        this.currentModalApplication = application;
        
        // Show/hide modal action buttons based on status
        const approveBtn = document.getElementById('modalApprove');
        const rejectBtn = document.getElementById('modalReject');
        
        if (application.status === 'pending') {
            approveBtn.style.display = 'inline-flex';
            rejectBtn.style.display = 'inline-flex';
        } else {
            approveBtn.style.display = 'none';
            rejectBtn.style.display = 'none';
        }
        
        this.showModal();
    }
    
    showModal() {
        document.getElementById('modalOverlay').classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        document.getElementById('modalOverlay').classList.remove('active');
        document.body.style.overflow = '';
        this.currentModalApplication = null;
    }
    
    handleModalAction(action) {
        if (!this.currentModalApplication) return;
        if (action === 'approve') {
            this.approveApplication(this.currentModalApplication.firebaseKey);
        } else if (action === 'reject') {
            this.rejectApplication(this.currentModalApplication.firebaseKey);
        }
        this.closeModal();
    }
    
    // ==========================================================================
    // Application Actions
    // ==========================================================================
    
    approveApplication(firebaseKey) {
        const appRef = ref(db, `applications/${firebaseKey}`);
        update(appRef, { status: 'approved' })
            .then(() => {
                this.showNotification('Application approved successfully', 'success');
            })
            .catch(err => {
                console.error(err);
                this.showNotification('Failed to approve application', 'error');
            });
    }

    rejectApplication(firebaseKey) {
        const appRef = ref(db, `applications/${firebaseKey}`);
        update(appRef, { status: 'rejected' })
            .then(() => {
                this.showNotification('Application rejected', 'error');
            })
            .catch(err => {
                console.error(err);
                this.showNotification('Failed to reject application', 'error');
            });
    }
    
    previewDocument(fileName) {
        this.showNotification(`Opening preview for ${fileName}`, 'info');
        // In a real application, this would open a document viewer
        console.log(`Preview document: ${fileName}`);
    }
    
    downloadDocument(fileName) {
        this.showNotification(`Downloading ${fileName}`, 'info');
        // In a real application, this would trigger a file download
        console.log(`Download document: ${fileName}`);
    }
    
    // ==========================================================================
    // Utility Functions
    // ==========================================================================
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#1e3a8a'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            font-size: 0.9rem;
            font-weight: 500;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// ==========================================================================
// Initialize Dashboard
// ==========================================================================

let dashboard;

document.addEventListener('DOMContentLoaded', () => {
    dashboard = new AdminDashboard();
    window.dashboard = dashboard;
});

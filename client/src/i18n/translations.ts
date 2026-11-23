export type Language = 'EN' | 'AR';

export interface AppTranslations {
  app: {
    brand: string;
    subtitle: string;
    searchPlaceholder: string;
  };
  nav: {
    dashboard: string;
    clients: string;
    knowledgeCenter: string;
    softwareTools: string;
    sqlScripts: string;
    checklists: string;
    settings: string;
  };
  auth: {
    signIn: string;
    signInTitle: string;
    signInSubtitle: string;
    username: string;
    usernamePlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    loginButton: string;
    loggingIn: string;
    logout: string;
    quickFillTitle: string;
    roleTechnician: string;
    roleApprover: string;
    roleAdmin: string;
    roleViewer: string;
    invalidCredentials: string;
    devHint: string;
  };
  roles: {
    ADMIN: string;
    APPROVER: string;
    TECHNICIAN: string;
    READ_ONLY: string;
  };
  common: {
    all: string;
    active: string;
    inactive: string;
    status: string;
    actions: string;
    edit: string;
    delete: string;
    cancel: string;
    save: string;
    saving: string;
    confirm: string;
    loading: string;
    search: string;
    viewDetails: string;
    copyPath: string;
    copied: string;
    printExport: string;
    back: string;
    optional: string;
    required: string;
    total: string;
    date: string;
    notes: string;
    evidence: string;
    download: string;
  };
  clients: {
    title: string;
    subtitle: string;
    addClient: string;
    editClient: string;
    clientCode: string;
    nameEn: string;
    nameAr: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    location: string;
    supportTier: string;
    technicalNotes: string;
    activeSupport: string;
    inactiveSupport: string;
    tabs: {
      overview: string;
      credentials: string;
      dataCollection: string;
      checklists: string;
    };
    overview: {
      basicInfoTitle: string;
      technicalNotesTitle: string;
      recentCollectionsTitle: string;
      recentActivitiesTitle: string;
      noCollections: string;
      noActivities: string;
      newCollectionAction: string;
    };
  };
  credentials: {
    title: string; subtitle: string; securityTitle: string; securityNotice: string; search: string; add: string;
    system: string; username: string; server: string; purpose: string; lastUpdated: string; actions: string;
    notes: string; updatedBy: string; view: string; edit: string; empty: string; noMatch: string;
    addTitle: string; editTitle: string; systemPlaceholder: string; usernamePlaceholder: string; password: string;
    passwordRequired: string; keepPassword: string; serverPlaceholder: string; purposePlaceholder: string;
    notesPlaceholder: string; cancel: string; save: string; saving: string; reveal: string; hide: string;
    copyUsername: string; copyServer: string; copyPassword: string; copied: string; masked: string;
    countdown: string; loadError: string; saveError: string; revealError: string; close: string; required: string;
  };
  checklists: Record<string, string>;
  dataCollection: {
    title: string;
    newRecordTitle: string;
    editRecordTitle: string;
    recordDetailsTitle: string;
    historyTitle: string;
    recordId: string;
    reason: string;
    ticketRef: string;
    technician: string;
    collectedAt: string;
    state: string;
    stateDraft: string;
    stateSaved: string;
    verification: string;
    statusNotChecked: string;
    statusVerified: string;
    statusFailed: string;
    sourceDevice: string;
    sourceOs: string;
    sourceDomain: string;
    sourceNotes: string;
    destinationDevice: string;
    destinationPath: string;
    storageType: string;
    storageTechnicianPc: string;
    storageTeamPc: string;
    storageSharedNetwork: string;
    storageExternal: string;
    storageOther: string;
    custodian: string;
    itemsCount: string;
    totalVolume: string;
    verificationNotes: string;
    generalNotes: string;
    sections: {
      general: string;
      source: string;
      dataItems: string;
      destination: string;
      verification: string;
      notes: string;
    };
    form: {
      addItem: string;
      removeItem: string;
      itemName: string;
      itemType: string;
      itemDescription: string;
      itemSourcePath: string;
      itemEstimatedSize: string;
      saveDraft: string;
      saveRecord: string;
      uploadEvidence: string;
      uploadEvidenceHint: string;
    };
    history: {
      filterReason: string;
      filterTechnician: string;
      filterVerification: string;
      filterState: string;
      filterDateRange: string;
      continueDraft: string;
      noRecordsMatch: string;
      recordsCountLabel: string;
      volumeArchivedLabel: string;
    };
    details: {
      chainOfCustody: string;
      inventoryTitle: string;
      verificationSignOff: string;
      evidenceAttachments: string;
      revisionCount: string;
      backToHistory: string;
    };
  };
  placeholders: {
    phaseNotice: string;
    designedApprovedNotice: string;
    plannedNotice: string;
    readyNotice: string;
    viewPrototypeScreenshots: string;
  };
  breadcrumbs: {
    home: string;
    clients: string;
    dataCollection: string;
    new: string;
    edit: string;
  };
}

export const translations: Record<Language, AppTranslations> = {
  EN: {
    app: {
      brand: 'SupportHub',
      subtitle: 'IT OPERATIONS',
      searchPlaceholder: 'Search clients, tickets, or documentation...',
    },
    nav: {
      dashboard: 'Dashboard',
      clients: 'Clients',
      knowledgeCenter: 'Technical Knowledge Center',
      softwareTools: 'Software & Tools',
      sqlScripts: 'SQL Scripts',
      checklists: 'Checklists',
      settings: 'Settings',
    },
    auth: {
      signIn: 'Sign In',
      signInTitle: 'Sign in to SupportHub',
      signInSubtitle: 'Internal IT Operations & Technical Support Platform',
      username: 'Username',
      usernamePlaceholder: 'Enter your username',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      loginButton: 'Sign In',
      loggingIn: 'Authenticating...',
      logout: 'Sign Out',
      quickFillTitle: 'Local Dev Quick Fill (Password: SupportHub@2026)',
      roleTechnician: 'Technician',
      roleApprover: 'Approver',
      roleAdmin: 'Admin',
      roleViewer: 'Auditor (Read-Only)',
      invalidCredentials: 'Invalid username or password',
      devHint: 'Default password for all seeded accounts: SupportHub@2026',
    },
    roles: {
      ADMIN: 'Administrator',
      APPROVER: 'Authorized Approver',
      TECHNICIAN: 'Lead Tech',
      READ_ONLY: 'Auditor',
    },
    common: {
      all: 'All',
      active: 'Active',
      inactive: 'Inactive',
      status: 'Status',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving...',
      confirm: 'Confirm',
      loading: 'Loading...',
      search: 'Search...',
      viewDetails: 'View Details',
      copyPath: 'Copy Path',
      copied: 'Copied!',
      printExport: 'Print / Export Summary',
      back: 'Back',
      optional: 'Optional',
      required: 'Required',
      total: 'Total',
      date: 'Date',
      notes: 'Notes',
      evidence: 'Evidence',
      download: 'Download',
    },
    clients: {
      title: 'Clients',
      subtitle: 'Technical client records, infrastructure profiles, and technical history',
      addClient: 'Add New Client',
      editClient: 'Edit Client',
      clientCode: 'Client Code',
      nameEn: 'Client Name (EN)',
      nameAr: 'Client Name (AR)',
      contactName: 'Contact Person',
      contactPhone: 'Contact Phone',
      contactEmail: 'Contact Email',
      location: 'Location / City',
      supportTier: 'Support Tier Target',
      technicalNotes: 'Technical Notes & Infrastructure Facts',
      activeSupport: 'Active Support',
      inactiveSupport: 'Inactive Support',
      tabs: {
        overview: 'Overview',
        credentials: 'Access Credentials',
        dataCollection: 'Data Collection',
        checklists: 'Checklists',
      },
      overview: {
        basicInfoTitle: 'Basic Client Information',
        technicalNotesTitle: 'Technical Notes',
        recentCollectionsTitle: 'Recent Data Collection Records',
        recentActivitiesTitle: 'Recent Technical Activities',
        noCollections: 'No data collection records yet for this client.',
        noActivities: 'No technical activities logged recently.',
        newCollectionAction: 'New Data Collection',
      },
    },
    credentials: {
      title: 'System Credentials & Access Keys', subtitle: 'Encrypted internal credentials for client infrastructure.',
      securityTitle: 'Security Notice', securityNotice: 'Credentials are restricted to authorized technicians. Viewing, copying, creating, and modifying credentials are recorded in the security audit trail.',
      search: 'Search by system, username, server, or purpose...', add: 'Add Credential', system: 'System / Application',
      username: 'Username / Account', server: 'Server / Hostname / URL', purpose: 'Purpose', lastUpdated: 'Last Updated',
      actions: 'Actions', notes: 'Additional Notes', updatedBy: 'Updated By', view: 'View Details', edit: 'Edit',
      empty: 'No credentials have been added for this client yet.', noMatch: 'No credentials match your search.',
      addTitle: 'Add New Credential', editTitle: 'Edit Credential', systemPlaceholder: 'e.g. Main ERP System',
      usernamePlaceholder: 'e.g. erp_admin', password: 'Password', passwordRequired: 'Password is required when adding a credential.',
      keepPassword: 'Leave blank to keep existing password', serverPlaceholder: 'e.g. server.example.com or 10.0.0.1:1433',
      purposePlaceholder: 'Describe what this account is used for', notesPlaceholder: 'Optional operational notes', cancel: 'Cancel',
      save: 'Save Credential', saving: 'Saving...', reveal: 'Reveal', hide: 'Hide', copyUsername: 'Copy Username',
      copyServer: 'Copy Host', copyPassword: 'Copy Password', copied: 'Copied', masked: 'Hidden for security',
      countdown: 'Hiding in {seconds}s', loadError: 'Unable to load credentials.', saveError: 'Unable to save credential.',
      revealError: 'Unable to reveal password.', close: 'Close', required: 'Required',
    },
    checklists: {
      libraryTitle: 'Checklist Templates', librarySubtitle: 'Standard procedures for consistent and auditable client support.', newTemplate: 'New Checklist Template', search: 'Search by template code, title, or category...', statusFilter: 'Status', allStatuses: 'All statuses', all: 'All', code: 'Template Code', title: 'Title', category: 'Category', version: 'Latest Version', status: 'Status', steps: 'Steps', updated: 'Last Updated', actions: 'Actions', view: 'View / Inspect', edit: 'Edit', submit: 'Submit for Approval', review: 'Review', loading: 'Loading checklists...', loadError: 'Unable to load checklists.', saveError: 'Unable to save checklist.', noTemplates: 'No checklist templates match these filters.', governance: 'Templates must be approved before technicians can use them.', draft: 'Draft', pendingApproval: 'Pending Approval', approved: 'Approved', rejected: 'Rejected', returned: 'Returned for Changes', empty: 'No steps have been added.', close: 'Close', createdBy: 'Created by', reviewedBy: 'Reviewed by', description: 'Description', approvalTitle: 'Review Checklist', approve: 'Approve', reject: 'Reject', rejectionReason: 'Reason for rejection', rejectionRequired: 'Enter a reason before rejecting this checklist.', reviewSuccess: 'Review decision saved.', submitSuccess: 'Checklist submitted for approval.',
      builderTitle: 'Checklist Template Builder', newBuilderTitle: 'Create Checklist Template', templateTitle: 'Template Title', templateCode: 'Template Code (optional)', categoryRequired: 'Category', descriptionOptional: 'Description (optional)', addStep: 'Add Step', step: 'Step', stepTitle: 'Step title', instructions: 'Instructions', required: 'Required', optional: 'Optional', moveUp: 'Move up', moveDown: 'Move down', deleteStep: 'Delete step', image: 'Instruction image', uploadImage: 'Upload image', imageHint: 'PNG, JPG, or WebP, up to 10 MB. Save the template before uploading images.', saveDraft: 'Save as Draft', submitSave: 'Save & Submit for Approval', cancel: 'Cancel', saving: 'Saving...', stepRequired: 'Add at least one step with a title and instructions.', titleRequired: 'Enter a template title and category.',
      importButton: 'Paste Steps / Quick Import', importTitle: 'Quick Import Steps', importHint: 'Paste numbered, bulleted, or blank-line-separated steps. The first line becomes the title; following lines become instructions.', importPlaceholder: '1. Check device and asset tag\nVerify the model and physical condition.\n\n2. Install updates\nApply current security updates.', parseImport: 'Import Steps', importEmpty: 'Paste at least one step to import.', optionalMarker: '(optional) / (اختياري)',
      start: 'Start New Checklist', startTitle: 'Start a Checklist', selectTemplate: 'Select an approved template version', noApproved: 'No approved checklist templates are available.', ticket: 'Ticket reference (optional)', runNotes: 'Execution notes (optional)', startRun: 'Start Checklist', starting: 'Starting...', startError: 'Unable to start checklist.', run: 'Run / Execute', selectClient: 'Select an active client', noActiveClients: 'No active clients are available.', recentExecutions: 'Recent & Active Executions', recentExecutionsHint: 'Recently started checklist runs across all clients.', noRecentExecutions: 'No checklist executions yet.',
      executionsTitle: 'Client Checklist Executions', noExecutions: 'No checklists have been run for this client.', template: 'Template', progress: 'Step Progress', started: 'Started', continue: 'Continue', open: 'View', inProgress: 'In Progress', completed: 'Completed',
      executionTitle: 'Checklist Execution', backToClient: 'Back to Client Checklists', client: 'Client', technician: 'Technician', startedAt: 'Started', progressTitle: 'Completion Progress', completedCount: 'completed', requiredStep: 'Required', optionalStep: 'Optional', pending: 'Pending', skipped: 'Skipped', markCompleted: 'Mark Completed', skip: 'Skip', reset: 'Reset to Pending', technicianNotes: 'Technician Notes', saveNotes: 'Save Notes', evidence: 'Proof Evidence', uploadEvidence: 'Upload evidence', evidenceHint: 'PNG, JPG, WebP, or PDF, up to 10 MB.', instructionImages: 'Reference Images', completeChecklist: 'Complete Checklist', completing: 'Completing...', completedReadOnly: 'This checklist is complete and read-only.', incompleteTitle: 'Required steps still need completion:', completeError: 'Unable to complete checklist.', stepSaveError: 'Unable to update this step.', evidenceError: 'Unable to upload evidence.', executionLoadError: 'Unable to load checklist execution.', filename: 'File', versionLabel: 'Version', optionalCanSkip: 'Optional steps may be skipped.',
      countLoading: 'Loading execution count...', actionError: 'The requested action failed. Please try again.', submittedBy: 'Submitted by', versionCreated: 'Version created', versionHistory: 'Version History', latest: 'Latest',
    },
    dataCollection: {
      title: 'Data Collection',
      newRecordTitle: 'New Data Collection Record',
      editRecordTitle: 'Edit Data Collection Record',
      recordDetailsTitle: 'Data Collection Details',
      historyTitle: 'Data Collection History',
      recordId: 'Record ID',
      reason: 'Reason / Purpose',
      ticketRef: 'Ticket / Task Ref',
      technician: 'Technician',
      collectedAt: 'Collected At',
      state: 'State',
      stateDraft: 'Draft',
      stateSaved: 'Saved',
      verification: 'Verification',
      statusNotChecked: 'Not Checked',
      statusVerified: 'Verified',
      statusFailed: 'Failed',
      sourceDevice: 'Source Device',
      sourceOs: 'Operating System',
      sourceDomain: 'Domain / Subnet',
      sourceNotes: 'Source Device Notes',
      destinationDevice: 'Destination Device',
      destinationPath: 'Exact Destination Folder Path',
      storageType: 'Storage Location Type',
      storageTechnicianPc: "Technician's PC",
      storageTeamPc: 'Support-Team PC',
      storageSharedNetwork: 'Shared Network Storage',
      storageExternal: 'External Storage Drive',
      storageOther: 'Other Approved Storage',
      custodian: 'Custodian Tech / Team',
      itemsCount: 'Items',
      totalVolume: 'Archived Volume',
      verificationNotes: 'Verification Notes',
      generalNotes: 'Additional Notes',
      sections: {
        general: '1. General Information',
        source: '2. Source Device',
        dataItems: '3. Data Collected',
        destination: '4. Destination / Storage Location',
        verification: '5. Backup Verification',
        notes: '6. Additional Notes',
      },
      form: {
        addItem: 'Add Collected Item',
        removeItem: 'Remove Item',
        itemName: 'Item Name / Type',
        itemType: 'Category / Extension',
        itemDescription: 'Description / Purpose',
        itemSourcePath: 'Original Source Path (on Source Device)',
        itemEstimatedSize: 'Estimated Size',
        saveDraft: 'Save as Draft',
        saveRecord: 'Save Data Collection Record',
        uploadEvidence: 'Attach Verification Evidence (PNG, JPG, WebP, PDF)',
        uploadEvidenceHint: 'Max 10 MB. Outside static web root with SHA-256 integrity hash.',
      },
      history: {
        filterReason: 'Filter Reason',
        filterTechnician: 'Filter Technician',
        filterVerification: 'Verification Status',
        filterState: 'Record State',
        filterDateRange: 'Date Range',
        continueDraft: 'Continue Draft',
        noRecordsMatch: 'No data collection records match the selected filters.',
        recordsCountLabel: 'Total Records',
        volumeArchivedLabel: 'Total Archived Volume',
      },
      details: {
        chainOfCustody: 'Chain of Custody & Context',
        inventoryTitle: 'Data Collected Inventory',
        verificationSignOff: 'Integrity Verification & Technician Sign-off',
        evidenceAttachments: 'Verification Evidence Attachments',
        revisionCount: 'Revision',
        backToHistory: 'Back to Data Collection History',
      },
    },
    placeholders: {
      phaseNotice: 'Phase Status',
      designedApprovedNotice: 'UI Approved in English & Arabic — Awaiting Phase 2 implementation.',
      plannedNotice: 'Future Module — Database schema prepared; UI to be designed in later phase.',
      readyNotice: 'Authentication and Application Shell are active and ready.',
      viewPrototypeScreenshots: 'Reference approved screens in docs/screenshots/',
    },
    breadcrumbs: {
      home: 'SupportHub',
      clients: 'Clients',
      dataCollection: 'Data Collection',
      new: 'New Record',
      edit: 'Edit Record',
    },
  },
  AR: {
    app: {
      brand: 'SupportHub',
      subtitle: 'عمليات تقنية المعلومات',
      searchPlaceholder: 'ابحث عن العملاء أو التذاكر أو التوثيق...',
    },
    nav: {
      dashboard: 'لوحة التحكم',
      clients: 'العملاء',
      knowledgeCenter: 'مركز المعرفة التقنية',
      softwareTools: 'البرامج والأدوات',
      sqlScripts: 'نصوص SQL',
      checklists: 'قوائم التحقق',
      settings: 'الإعدادات',
    },
    auth: {
      signIn: 'تسجيل الدخول',
      signInTitle: 'تسجيل الدخول إلى SupportHub',
      signInSubtitle: 'المنصة الداخلية لعمليات تقنية المعلومات والدعم الفني',
      username: 'اسم المستخدم',
      usernamePlaceholder: 'أدخل اسم المستخدم',
      password: 'كلمة المرور',
      passwordPlaceholder: 'أدخل كلمة المرور',
      loginButton: 'دخول',
      loggingIn: 'جارٍ التحقق...',
      logout: 'تسجيل الخروج',
      quickFillTitle: 'تعبئة سريعة لبيئة التطوير (كلمة المرور: SupportHub@2026)',
      roleTechnician: 'فني',
      roleApprover: 'معتمد',
      roleAdmin: 'مدير النظام',
      roleViewer: 'مراقب (قراءة فقط)',
      invalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة',
      devHint: 'كلمة المرور الافتراضية لجميع الحسابات: SupportHub@2026',
    },
    roles: {
      ADMIN: 'مدير النظام',
      APPROVER: 'معتمد إجراءات',
      TECHNICIAN: 'فني رئيسي',
      READ_ONLY: 'مراقب تدقيق',
    },
    common: {
      all: 'الكل',
      active: 'نشط',
      inactive: 'غير نشط',
      status: 'الحالة',
      actions: 'الإجراءات',
      edit: 'تعديل',
      delete: 'حذف',
      cancel: 'إلغاء',
      save: 'حفظ',
      saving: 'جارٍ الحفظ...',
      confirm: 'تأكيد',
      loading: 'جارٍ التحميل...',
      search: 'بحث...',
      viewDetails: 'عرض التفاصيل',
      copyPath: 'نسخ المسار',
      copied: 'تم النسخ!',
      printExport: 'طباعة / تصدير الملخص',
      back: 'رجوع',
      optional: 'اختياري',
      required: 'إلزامي',
      total: 'الإجمالي',
      date: 'التاريخ',
      notes: 'الملاحظات',
      evidence: 'الإثباتات',
      download: 'تنزيل',
    },
    clients: {
      title: 'العملاء',
      subtitle: 'السجلات الفنية للعملاء، ملفات البنية التحتية، والتاريخ التقني',
      addClient: 'إضافة عميل جديد',
      editClient: 'تعديل بيانات العميل',
      clientCode: 'رمز العميل',
      nameEn: 'اسم العميل (EN)',
      nameAr: 'اسم العميل (AR)',
      contactName: 'الشخص المسؤول',
      contactPhone: 'هاتف التواصل',
      contactEmail: 'البريد الإلكتروني',
      location: 'الموقع / المدينة',
      supportTier: 'مستوى هدف الاستجابة',
      technicalNotes: 'الملاحظات التقنية وبيانات البنية التحتية',
      activeSupport: 'دعم نشط',
      inactiveSupport: 'دعم متوقف',
      tabs: {
        overview: 'نظرة عامة',
        credentials: 'بيانات الاعتماد',
        dataCollection: 'جمع البيانات',
        checklists: 'قوائم التحقق',
      },
      overview: {
        basicInfoTitle: 'المعلومات الأساسية للعميل',
        technicalNotesTitle: 'الملاحظات الفنية',
        recentCollectionsTitle: 'أحدث سجلات جمع البيانات',
        recentActivitiesTitle: 'الأنشطة الفنية الأخيرة',
        noCollections: 'لا توجد سجلات جمع بيانات لهذا العميل حتى الآن.',
        noActivities: 'لا توجد أنشطة فنية مسجلة مؤخراً.',
        newCollectionAction: 'سجل جمع بيانات جديد',
      },
    },
    credentials: {
      title: 'بيانات اعتماد الأنظمة ومفاتيح الوصول', subtitle: 'بيانات اعتماد داخلية مشفرة للبنية التحتية للعميل.',
      securityTitle: 'تنبيه أمني', securityNotice: 'يقتصر الوصول إلى بيانات الاعتماد على الفنيين المصرح لهم. يتم تسجيل العرض والنسخ والإنشاء والتعديل في سجل التدقيق الأمني.',
      search: 'ابحث حسب النظام أو المستخدم أو الخادم أو الغرض...', add: 'إضافة بيانات اعتماد', system: 'النظام / التطبيق',
      username: 'اسم المستخدم / الحساب', server: 'الخادم / المضيف / الرابط', purpose: 'الغرض', lastUpdated: 'آخر تحديث',
      actions: 'الإجراءات', notes: 'ملاحظات إضافية', updatedBy: 'تم التحديث بواسطة', view: 'عرض التفاصيل', edit: 'تعديل',
      empty: 'لم تتم إضافة بيانات اعتماد لهذا العميل بعد.', noMatch: 'لا توجد بيانات اعتماد مطابقة للبحث.',
      addTitle: 'إضافة بيانات اعتماد جديدة', editTitle: 'تعديل بيانات الاعتماد', systemPlaceholder: 'مثال: نظام تخطيط موارد المؤسسة',
      usernamePlaceholder: 'مثال: erp_admin', password: 'كلمة المرور', passwordRequired: 'كلمة المرور مطلوبة عند الإضافة.',
      keepPassword: 'اترك الحقل فارغاً للاحتفاظ بكلمة المرور الحالية', serverPlaceholder: 'مثال: server.example.com أو 10.0.0.1:1433',
      purposePlaceholder: 'اشرح استخدام هذا الحساب', notesPlaceholder: 'ملاحظات تشغيلية اختيارية', cancel: 'إلغاء',
      save: 'حفظ بيانات الاعتماد', saving: 'جارٍ الحفظ...', reveal: 'إظهار', hide: 'إخفاء', copyUsername: 'نسخ اسم المستخدم',
      copyServer: 'نسخ المضيف', copyPassword: 'نسخ كلمة المرور', copied: 'تم النسخ', masked: 'مخفية لأسباب أمنية',
      countdown: 'سيتم الإخفاء خلال {seconds} ثانية', loadError: 'تعذر تحميل بيانات الاعتماد.', saveError: 'تعذر حفظ بيانات الاعتماد.',
      revealError: 'تعذر إظهار كلمة المرور.', close: 'إغلاق', required: 'مطلوب',
    },
    checklists: {
      libraryTitle: 'قوالب قوائم التحقق', librarySubtitle: 'إجراءات موحدة لدعم العملاء بشكل متسق وقابل للتدقيق.', newTemplate: 'قالب قائمة تحقق جديد', search: 'ابحث برمز القالب أو العنوان أو الفئة...', statusFilter: 'الحالة', allStatuses: 'جميع الحالات', all: 'الكل', code: 'رمز القالب', title: 'العنوان', category: 'الفئة', version: 'أحدث إصدار', status: 'الحالة', steps: 'الخطوات', updated: 'آخر تحديث', actions: 'الإجراءات', view: 'عرض / معاينة', edit: 'تعديل', submit: 'إرسال للموافقة', review: 'مراجعة', loading: 'جارٍ تحميل قوائم التحقق...', loadError: 'تعذر تحميل قوائم التحقق.', saveError: 'تعذر حفظ قائمة التحقق.', noTemplates: 'لا توجد قوالب تطابق عوامل التصفية.', governance: 'يجب اعتماد القوالب قبل أن يستخدمها الفنيون.', draft: 'مسودة', pendingApproval: 'بانتظار الموافقة', approved: 'معتمد', rejected: 'مرفوض', returned: 'معاد للتعديل', empty: 'لم تتم إضافة خطوات بعد.', close: 'إغلاق', createdBy: 'أنشئ بواسطة', reviewedBy: 'راجعه', description: 'الوصف', approvalTitle: 'مراجعة القائمة', approve: 'موافقة', reject: 'رفض', rejectionReason: 'سبب الرفض', rejectionRequired: 'أدخل سبباً قبل رفض القائمة.', reviewSuccess: 'تم حفظ قرار المراجعة.', submitSuccess: 'تم إرسال القائمة للموافقة.',
      builderTitle: 'منشئ قالب قائمة التحقق', newBuilderTitle: 'إنشاء قالب قائمة تحقق', templateTitle: 'عنوان القالب', templateCode: 'رمز القالب (اختياري)', categoryRequired: 'الفئة', descriptionOptional: 'الوصف (اختياري)', addStep: 'إضافة خطوة', step: 'خطوة', stepTitle: 'عنوان الخطوة', instructions: 'التعليمات', required: 'مطلوبة', optional: 'اختيارية', moveUp: 'تحريك لأعلى', moveDown: 'تحريك لأسفل', deleteStep: 'حذف الخطوة', image: 'صورة تعليمية', uploadImage: 'رفع صورة', imageHint: 'PNG أو JPG أو WebP، بحد أقصى 10 ميغابايت. احفظ القالب قبل رفع الصور.', saveDraft: 'حفظ كمسودة', submitSave: 'حفظ وإرسال للموافقة', cancel: 'إلغاء', saving: 'جارٍ الحفظ...', stepRequired: 'أضف خطوة واحدة على الأقل مع عنوان وتعليمات.', titleRequired: 'أدخل عنوان القالب والفئة.',
      importButton: 'لصق الخطوات / استيراد سريع', importTitle: 'استيراد الخطوات بسرعة', importHint: 'الصق خطوات مرقمة أو بنقاط أو مفصولة بأسطر فارغة. السطر الأول هو العنوان وما يليه هو التعليمات.', importPlaceholder: '١. افحص الجهاز ورقم الأصل\nتحقق من الطراز والحالة المادية.\n\n٢. ثبت التحديثات\nطبق آخر تحديثات الأمان.', parseImport: 'استيراد الخطوات', importEmpty: 'الصق خطوة واحدة على الأقل للاستيراد.', optionalMarker: '(optional) / (اختياري)',
      start: 'بدء قائمة تحقق', startTitle: 'بدء قائمة تحقق جديدة', selectTemplate: 'اختر إصدار قالب معتمداً', noApproved: 'لا توجد قوالب قوائم تحقق معتمدة حالياً.', ticket: 'مرجع التذكرة (اختياري)', runNotes: 'ملاحظات التنفيذ (اختياري)', startRun: 'بدء القائمة', starting: 'جارٍ البدء...', startError: 'تعذر بدء قائمة التحقق.',
      executionsTitle: 'تنفيذ قوائم التحقق للعميل', noExecutions: 'لم يتم تنفيذ قوائم تحقق لهذا العميل.', template: 'القالب', progress: 'تقدم الخطوات', started: 'تاريخ البدء', continue: 'متابعة', open: 'عرض', inProgress: 'قيد التنفيذ', completed: 'مكتملة',
      run: 'تشغيل / تنفيذ', selectClient: 'اختر عميلاً نشطاً', noActiveClients: 'لا يوجد عملاء نشطون.', recentExecutions: 'التنفيذات الأخيرة والنشطة', recentExecutionsHint: 'أحدث عمليات تنفيذ قوائم التحقق لجميع العملاء.', noRecentExecutions: 'لا توجد عمليات تنفيذ حتى الآن.',
      executionTitle: 'تنفيذ قائمة التحقق', backToClient: 'العودة إلى قوائم العميل', client: 'العميل', technician: 'الفني', startedAt: 'بدأت في', progressTitle: 'تقدم الإنجاز', completedCount: 'مكتملة', requiredStep: 'مطلوبة', optionalStep: 'اختيارية', pending: 'قيد الانتظار', skipped: 'متخطاة', markCompleted: 'تحديد كمكتملة', skip: 'تخطي', reset: 'إعادة إلى الانتظار', technicianNotes: 'ملاحظات الفني', saveNotes: 'حفظ الملاحظات', evidence: 'أدلة الإثبات', uploadEvidence: 'رفع إثبات', evidenceHint: 'PNG أو JPG أو WebP أو PDF، بحد أقصى 10 ميغابايت.', instructionImages: 'صور مرجعية', completeChecklist: 'إكمال قائمة التحقق', completing: 'جارٍ الإكمال...', completedReadOnly: 'اكتملت هذه القائمة وهي للقراءة فقط.', incompleteTitle: 'الخطوات المطلوبة التي ما زالت غير مكتملة:', completeError: 'تعذر إكمال قائمة التحقق.', stepSaveError: 'تعذر تحديث هذه الخطوة.', evidenceError: 'تعذر رفع الإثبات.', executionLoadError: 'تعذر تحميل تنفيذ قائمة التحقق.', filename: 'الملف', versionLabel: 'الإصدار', optionalCanSkip: 'يمكن تخطي الخطوات الاختيارية.',
      countLoading: 'جارٍ تحميل عدد عمليات التنفيذ...', actionError: 'تعذر تنفيذ الإجراء. حاول مرة أخرى.', submittedBy: 'قدمه', versionCreated: 'تاريخ الإصدار', versionHistory: 'سجل الإصدارات', latest: 'الأحدث',
    },
    dataCollection: {
      title: 'جمع البيانات',
      newRecordTitle: 'سجل جمع بيانات جديد',
      editRecordTitle: 'تعديل سجل جمع البيانات',
      recordDetailsTitle: 'تفاصيل جمع البيانات',
      historyTitle: 'سجل جمع البيانات',
      recordId: 'معرف السجل',
      reason: 'السبب / الغرض',
      ticketRef: 'مرجع التذكرة / المهمة',
      technician: 'الفني المسؤول',
      collectedAt: 'تاريخ الجمع',
      state: 'حالة السجل',
      stateDraft: 'مسودة',
      stateSaved: 'محفوظ',
      verification: 'التحقق الفني',
      statusNotChecked: 'لم يُفحص',
      statusVerified: 'تم التحقق',
      statusFailed: 'فشل الفحص',
      sourceDevice: 'الجهاز المصدر',
      sourceOs: 'نظام التشغيل',
      sourceDomain: 'النطاق / الشبكة',
      sourceNotes: 'ملاحظات الجهاز المصدر',
      destinationDevice: 'جهاز التخزين الوجهة',
      destinationPath: 'المسار الدقيق لمجلد الحفظ',
      storageType: 'نوع وسيط التخزين',
      storageTechnicianPc: 'حاسوب الفني',
      storageTeamPc: 'حاسوب فريق الدعم',
      storageSharedNetwork: 'مساحة تخزين شبكية مشتركة',
      storageExternal: 'وحدة تخزين خارجية',
      storageOther: 'موقع تخزين معتمد آخر',
      custodian: 'الفني / الفريق المسؤول عن النسخة',
      itemsCount: 'العناصر',
      totalVolume: 'الحجم المؤرشف',
      verificationNotes: 'ملاحظات التحقق',
      generalNotes: 'ملاحظات إضافية',
      sections: {
        general: '1. المعلومات العامة',
        source: '2. الجهاز المصدر',
        dataItems: '3. البيانات المجمعة',
        destination: '4. وجهة التخزين',
        verification: '5. التحقق من النسخة الاحتياطية',
        notes: '6. ملاحظات إضافية',
      },
      form: {
        addItem: 'إضافة عنصر مجمع',
        removeItem: 'حذف العنصر',
        itemName: 'اسم العنصر / نوعه',
        itemType: 'التصنيف / الامتداد',
        itemDescription: 'الوصف / الغرض',
        itemSourcePath: 'المسار الأصلي على الجهاز المصدر',
        itemEstimatedSize: 'الحجم التقديري',
        saveDraft: 'حفظ كمسودة',
        saveRecord: 'حفظ سجل جمع البيانات',
        uploadEvidence: 'إرفاق إثبات التحقق (PNG, JPG, WebP, PDF)',
        uploadEvidenceHint: 'الحجم الأقصى 10 ميغابايت. خارج مجلد الويب مع تجزئة SHA-256.',
      },
      history: {
        filterReason: 'تصفية حسب السبب',
        filterTechnician: 'تصفية حسب الفني',
        filterVerification: 'حالة التحقق',
        filterState: 'حالة السجل',
        filterDateRange: 'النطاق الزمني',
        continueDraft: 'متابعة المسودة',
        noRecordsMatch: 'لا توجد سجلات جمع بيانات مطابقة للفلاتر المحددة.',
        recordsCountLabel: 'إجمالي السجلات',
        volumeArchivedLabel: 'إجمالي الحجم المؤرشف',
      },
      details: {
        chainOfCustody: 'سلسلة العهدة والسياق العام',
        inventoryTitle: 'جرد البيانات المجمعة',
        verificationSignOff: 'التحقق من السلامة واعتماد الفني',
        evidenceAttachments: 'مرفقات إثبات التحقق',
        revisionCount: 'المراجعة',
        backToHistory: 'العودة إلى سجل جمع البيانات',
      },
    },
    placeholders: {
      phaseNotice: 'حالة المرحلة',
      designedApprovedNotice: 'واجهة معتمدة باللغتين الإنجليزية والعربية — بانتظار تنفيذ المرحلة القادمة.',
      plannedNotice: 'وحدة مستقبلية — تم تجهيز مخطط قاعدة البيانات؛ سيتم تصميم الواجهة في مرحلة لاحقة.',
      readyNotice: 'المصادقة والإطار العام للتطبيق نشطان وجاهزان.',
      viewPrototypeScreenshots: 'راجع التصاميم المعتمدة في docs/screenshots/',
    },
    breadcrumbs: {
      home: 'SupportHub',
      clients: 'العملاء',
      dataCollection: 'جمع البيانات',
      new: 'سجل جديد',
      edit: 'تعديل السجل',
    },
  },
};

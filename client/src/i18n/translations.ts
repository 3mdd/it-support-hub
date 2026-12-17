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
    refresh: string;
    description: string;
    title: string;
    category: string;
    target: string;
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
      networkPaths: string;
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
  dashboard: {
    title: string;
    subtitle: string;
    kpi: {
      activeClients: string;
      storedCredentials: string;
      approvedChecklists: string;
      pendingApprovals: string;
      activeExecutions: string;
      completedExecutions: string;
      knowledgeArticles: string;
      troubleshootingIssues: string;
      softwareTools: string;
      sqlSnippets: string;
    };
    recentActivity: string;
    recentActivitySubtitle: string;
    noActivity: string;
    viewAllLogs: string;
    viewModule: string;
  };
  networkPaths: {
    title: string;
    subtitle: string;
    addPath: string;
    editPath: string;
    pathTitle: string;
    pathTitlePlaceholder: string;
    networkPath: string;
    networkPathPlaceholder: string;
    pathType: string;
    username: string;
    usernamePlaceholder: string;
    description: string;
    descriptionPlaceholder: string;
    activeStatus: string;
    copySuccess: string;
    empty: string;
    noMatch: string;
    deleteConfirm: string;
    deactivate: string;
    activate: string;
    validationError: string;
    pathTypes: {
      UNC: string;
      SMB: string;
      NFS: string;
      HTTP: string;
      FTP: string;
      LOCAL: string;
    };
  };
  knowledge: {
    title: string;
    subtitle: string;
    badgeLabel: string;
    tabGuides: string;
    tabProblems: string;
    newEntry: string;
    editEntry: string;
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    filterTag: string;
    author: string;
    reviewer: string;
    notReviewed: string;
    staffFallback: string;
    symptoms: string;
    symptomsPlaceholder: string;
    possibleCauses: string;
    possibleCausesPlaceholder: string;
    diagnosticSteps: string;
    diagnosticPlaceholder: string;
    resolutionSteps: string;
    resolutionPlaceholder: string;
    affectedSystem: string;
    affectedSystemPlaceholder: string;
    summary: string;
    summaryPlaceholder: string;
    content: string;
    contentPlaceholder: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    categoryPlaceholder: string;
    statusLabel: string;
    tags: string;
    tagsPlaceholder: string;
    emptyGuides: string;
    emptyProblems: string;
    published: string;
    draft: string;
    archived: string;
    deleteConfirm: string;
    validationError: string;
  };
  software: {
    title: string;
    subtitle: string;
    badgeLabel: string;
    addSoftware: string;
    editSoftware: string;
    searchPlaceholder: string;
    allCategories: string;
    name: string;
    namePlaceholder: string;
    vendor: string;
    vendorPlaceholder: string;
    version: string;
    versionPlaceholder: string;
    category: string;
    categoryPlaceholder: string;
    downloadLocation: string;
    downloadLocationPlaceholder: string;
    purpose: string;
    purposePlaceholder: string;
    installNotes: string;
    installNotesPlaceholder: string;
    copyInstallerPath: string;
    copiedInstallerPath: string;
    empty: string;
    deleteConfirm: string;
    validationError: string;
  };
  sqlScripts: {
    title: string;
    subtitle: string;
    badgeLabel: string;
    queryLabel: string;
    sqlLabel: string;
    cmdLabel: string;
    commandTypeLabel: string;
    allTypes: string;
    typeSql: string;
    typeCmd: string;
    typeSqlDesc: string;
    typeCmdDesc: string;
    addScript: string;
    editScript: string;
    searchPlaceholder: string;
    allCategories: string;
    allRiskLevels: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    categoryPlaceholder: string;
    riskLevel: string;
    targetSystem: string;
    targetSystemPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    sqlCode: string;
    sqlCodePlaceholder: string;
    sqlCodePlaceholderCmd: string;
    parametersPrecautions: string;
    parametersPlaceholder: string;
    copySql: string;
    copiedSql: string;
    riskLow: string;
    riskMedium: string;
    riskHigh: string;
    riskCritical: string;
    empty: string;
    deleteConfirm: string;
    validationError: string;
    fetchError: string;
    saveError: string;
    deleteError: string;
  };
  settings: {
    title: string;
    subtitle: string;
    badgeLabel: string;
    tabAuditLogs: string;
    tabUsers: string;
    audit: {
      searchPlaceholder: string;
      filterAction: string;
      filterEntity: string;
      allActions: string;
      allEntities: string;
      timestamp: string;
      actor: string;
      action: string;
      entity: string;
      client: string;
      ipAddress: string;
      details: string;
      empty: string;
      pageOf: string;
      previous: string;
      next: string;
      detailsTitle: string;
      entityTypeId: string;
      timestampUtc: string;
      payloadDetails: string;
      globalNone: string;
      systemActor: string;
    };
    users: {
      addUser: string;
      editUser: string;
      searchPlaceholder: string;
      username: string;
      usernamePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      fullNameEn: string;
      fullNameEnPlaceholder: string;
      fullNameAr: string;
      fullNameArPlaceholder: string;
      fullNameEnAr: string;
      role: string;
      roleOptions: {
        TECHNICIAN: string;
        APPROVER: string;
        ADMIN: string;
        READ_ONLY: string;
      };
      preferredLanguage: string;
      status: string;
      password: string;
      passwordPlaceholder: string;
      newPasswordOptional: string;
      active: string;
      inactive: string;
      toggleStatus: string;
      empty: string;
      selfDeactivationWarning: string;
      metrics: string;
      kbCount: string;
      runsCount: string;
    };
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
      dashboard: 'Overview',
      clients: 'Clients',
      knowledgeCenter: 'Guides & Fixes',
      softwareTools: 'Software & Tools',
      sqlScripts: 'SQL & CMD Commands',
      checklists: 'Task Checklists',
      settings: 'Settings & Audit',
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
      quickFillTitle: 'Quick Fill (Read-Only)',
      roleTechnician: 'Technician',
      roleApprover: 'Approver',
      roleAdmin: 'Admin',
      roleViewer: 'Auditor (Read-Only)',
      invalidCredentials: 'Invalid username or password',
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
      refresh: 'Refresh',
      description: 'Description',
      title: 'Title',
      category: 'Category',
      target: 'Target',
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
        credentials: 'Passwords & Logins',
        dataCollection: 'Client Specs & Notes',
        checklists: 'Task Checklists',
        networkPaths: 'Network Shares',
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
      libraryTitle: 'Task Checklist Templates', librarySubtitle: 'Standard procedures for consistent and auditable client support.', newTemplate: 'New Task Template', search: 'Search by template code, title, or category...', statusFilter: 'Status', allStatuses: 'All statuses', all: 'All', code: 'Template Code', title: 'Title', category: 'Category', version: 'Latest Version', status: 'Status', steps: 'Steps', updated: 'Last Updated', actions: 'Actions', view: 'View / Inspect', edit: 'Edit', submit: 'Submit for Approval', review: 'Review', loading: 'Loading checklists...', loadError: 'Unable to load checklists.', saveError: 'Unable to save checklist.', noTemplates: 'No checklist templates match these filters.', governance: 'Templates must be approved before technicians can use them.', draft: 'Draft', pendingApproval: 'Pending Approval', approved: 'Approved', rejected: 'Rejected', returned: 'Returned for Changes', empty: 'No steps have been added.', close: 'Close', createdBy: 'Created by', reviewedBy: 'Reviewed by', description: 'Description', approvalTitle: 'Review Checklist', approve: 'Approve', reject: 'Reject', rejectionReason: 'Reason for rejection', rejectionRequired: 'Enter a reason before rejecting this checklist.', reviewSuccess: 'Review decision saved.', submitSuccess: 'Checklist submitted for approval.',
      builderTitle: 'Checklist Template Builder', newBuilderTitle: 'Create Checklist Template', templateTitle: 'Template Title', templateCode: 'Template Code (optional)', categoryRequired: 'Category', descriptionOptional: 'Description (optional)', addStep: 'Add Step', step: 'Step', stepTitle: 'Step title', instructions: 'Instructions', required: 'Required', optional: 'Optional', moveUp: 'Move up', moveDown: 'Move down', deleteStep: 'Delete step', image: 'Instruction image', uploadImage: 'Upload image', imageHint: 'PNG, JPG, or WebP, up to 10 MB. Save the template before uploading images.', saveDraft: 'Save as Draft', submitSave: 'Save & Submit for Approval', cancel: 'Cancel', saving: 'Saving...', stepRequired: 'Add at least one step with a title and instructions.', titleRequired: 'Enter a template title and category.',
      importButton: 'Paste Steps / Quick Import', importTitle: 'Quick Import Steps', importHint: 'Paste numbered, bulleted, or blank-line-separated steps. The first line becomes the title; following lines become instructions.', importPlaceholder: '1. Check device and asset tag\nVerify the model and physical condition.\n\n2. Install updates\nApply current security updates.', parseImport: 'Import Steps', importEmpty: 'Paste at least one step to import.', optionalMarker: '(optional) / (اختياري)',
      copyAiPrompt: 'Copy AI Prompt', aiPromptCopied: 'Copied!', aiPromptDesc: 'Copy a ready-made formatting prompt to paste into ChatGPT, Claude, or any AI alongside your raw notes.',
      cancelExecution: 'Cancel Execution', cancelExecutionTitle: 'Cancel Checklist Execution', cancelExecutionConfirm: 'Are you sure you want to cancel this checklist execution? This will stop further progress.', cancelReasonLabel: 'Cancellation Reason (optional)', cancelReasonPlaceholder: 'e.g. Work scope changed, duplicate run, or client requested stop...', confirmCancel: 'Confirm Cancellation',
      deleteRun: 'Delete Run', deleteRunTitle: 'Delete Checklist Execution', deleteRunConfirm: 'Are you sure you want to permanently delete this execution? This action cannot be undone.', confirmDelete: 'Delete Permanently',
      cancelled: 'Cancelled', cancelledReadOnly: 'This checklist execution has been cancelled and is read-only.', cancellationReason: 'Cancellation Reason', deleteSuccess: 'Checklist execution deleted successfully.', cancelSuccess: 'Checklist execution cancelled successfully.', deleting: 'Deleting...', cancelling: 'Cancelling...',
      start: 'Start New Checklist', startTitle: 'Start a Checklist', selectTemplate: 'Select an approved template version', noApproved: 'No approved task templates are available.', ticket: 'Ticket reference (optional)', runNotes: 'Execution notes (optional)', startRun: 'Start Checklist', starting: 'Starting...', startError: 'Unable to start checklist.', run: 'Run / Execute', selectClient: 'Select an active client', noActiveClients: 'No active clients are available.', recentExecutions: 'Recent & Active Executions', recentExecutionsHint: 'Recently started task template runs across all clients.', noRecentExecutions: 'No checklist executions yet.',
      executionsTitle: 'Client Checklist Executions', noExecutions: 'No checklists have been run for this client.', template: 'Template', progress: 'Step Progress', started: 'Started', continue: 'Continue', open: 'View', inProgress: 'In Progress', completed: 'Completed',
      executionTitle: 'Checklist Execution', backToClient: 'Back to Client Checklists', client: 'Client', technician: 'Technician', startedAt: 'Started', progressTitle: 'Completion Progress', completedCount: 'completed', requiredStep: 'Required', optionalStep: 'Optional', pending: 'Pending', skipped: 'Skipped', markCompleted: 'Mark Completed', unmarkCompleted: 'Undo completion', skip: 'Skip', reset: 'Reset to Pending', technicianNotes: 'Technician Notes', saveNotes: 'Save Notes', evidence: 'Proof Evidence', uploadEvidence: 'Upload evidence', evidenceHint: 'PNG, JPG, WebP, or PDF, up to 10 MB.', instructionImages: 'Reference Images', completeChecklist: 'Complete Checklist', completing: 'Completing...', completedReadOnly: 'This checklist is complete and read-only.', incompleteTitle: 'Required steps still need completion:', completeError: 'Unable to complete checklist.', stepSaveError: 'Unable to update this step.', evidenceError: 'Unable to upload evidence.', executionLoadError: 'Unable to load checklist execution.', filename: 'File', versionLabel: 'Version', optionalCanSkip: 'Optional steps may be skipped.',
      countLoading: 'Loading execution count...', actionError: 'The requested action failed. Please try again.', submittedBy: 'Submitted by', versionCreated: 'Version created', versionHistory: 'Version History', latest: 'Latest',
      readOnlyStartedBy: 'Read-only — started by {name}',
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
    dashboard: {
      title: 'Overview',
      subtitle: 'Technical operations overview, live infrastructure KPIs, and latest activity trail',
      kpi: {
        activeClients: 'Active Clients',
        storedCredentials: 'Saved Passwords & Logins',
        approvedChecklists: 'Approved Task Templates',
        pendingApprovals: 'Pending Approvals',
        activeExecutions: 'Active Executions',
        completedExecutions: 'Completed Runs',
        knowledgeArticles: 'Guides & Articles',
        troubleshootingIssues: 'Troubleshooting KB',
        softwareTools: 'Software & Tools',
        sqlSnippets: 'SQL & CMD Commands',
      },
      recentActivity: 'Recent Activity Feed',
      recentActivitySubtitle: 'Latest system-wide technical operations and audit trail events',
      noActivity: 'No technical activity recorded yet.',
      viewAllLogs: 'View Full Audit Trail',
      viewModule: 'Open Module',
    },
    networkPaths: {
      title: 'Network & Share Paths',
      subtitle: 'Central repository of UNC file shares, backup repositories, and server paths',
      addPath: 'Add Network Path',
      editPath: 'Edit Network Path',
      pathTitle: 'Path Title / Label',
      pathTitlePlaceholder: 'e.g. NAS Backup Share or Support Tools Drive',
      networkPath: 'UNC / Network Path',
      networkPathPlaceholder: 'e.g. \\\\NAS-SUPPORT-01\\Share\\Software',
      pathType: 'Path Type',
      username: 'Required Account / Access Role',
      usernamePlaceholder: 'e.g. DOMAIN\\admin_svc or Anonymous',
      description: 'Purpose & Access Instructions',
      descriptionPlaceholder: 'Operational guidelines or required VPN connectivity notes...',
      activeStatus: 'Active Path',
      copySuccess: 'Network path copied to clipboard!',
      empty: 'No network paths registered for this client yet.',
      noMatch: 'No network paths match the current criteria.',
      deleteConfirm: 'Are you sure you want to deactivate this network path?',
      deactivate: 'Deactivate',
      activate: 'Activate',
      validationError: 'Please provide both title and network path.',
      pathTypes: {
        UNC: 'UNC Share (\\\\host\\share)',
        SMB: 'SMB Share',
        NFS: 'NFS Mount',
        HTTP: 'Web / WebDAV',
        FTP: 'FTP / SFTP',
        LOCAL: 'Local Drive Path',
      },
    },
    knowledge: {
      title: 'Guides & Fixes',
      subtitle: 'Operational runbooks, standard operating procedures, and diagnostic solutions',
      badgeLabel: 'KB Repository',
      tabGuides: 'Guides & Articles',
      tabProblems: 'Problems & Solutions',
      newEntry: 'New Knowledge Entry',
      editEntry: 'Edit Knowledge Entry',
      searchPlaceholder: 'Search articles, error codes, symptoms, or steps...',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      filterTag: 'Filter by Tag',
      author: 'Author',
      reviewer: 'Reviewer',
      notReviewed: 'Pending Review',
      staffFallback: 'Staff',
      symptoms: 'Observed Symptoms',
      symptomsPlaceholder: 'Observed error messages, user reports, event IDs...',
      possibleCauses: 'Potential Root Causes',
      possibleCausesPlaceholder: 'Potential configuration issues, network bottlenecks, corrupted files...',
      diagnosticSteps: 'Diagnostic & Triage Steps',
      diagnosticPlaceholder: 'Commands, log files, or verification checks to run first...',
      resolutionSteps: 'Step-by-Step Resolution',
      resolutionPlaceholder: 'Exact remediation commands and post-fix verification steps...',
      affectedSystem: 'Target System / Technology',
      affectedSystemPlaceholder: 'e.g. Windows Server 2022, Microsoft SQL 2019, Exchange Online',
      summary: 'Executive Summary',
      summaryPlaceholder: 'Brief summary of this knowledge document...',
      content: 'Article Content (Markdown)',
      contentPlaceholder: 'Step-by-step procedures, technical specifications, and configuration details...',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. How to configure DNS forwarders or Outlook synchronization failure',
      categoryLabel: 'Category',
      categoryPlaceholder: 'e.g. Active Directory, Networking, SQL Server',
      statusLabel: 'Status',
      tags: 'Tags (comma-separated)',
      tagsPlaceholder: 'e.g. active-directory, dns, sql-server',
      emptyGuides: 'No guides or articles found.',
      emptyProblems: 'No troubleshooting solutions found.',
      published: 'Published',
      draft: 'Draft',
      archived: 'Archived',
      deleteConfirm: 'Are you sure you want to delete this knowledge entry?',
      validationError: 'Please provide both title and category.',
    },
    software: {
      title: 'Software & Tools',
      subtitle: 'Verified installation media, diagnostic utilities, and approved packages',
      badgeLabel: 'Toolbox',
      addSoftware: 'Add Software Item',
      editSoftware: 'Edit Software Item',
      searchPlaceholder: 'Search by software name, vendor, category, or purpose...',
      allCategories: 'All Categories',
      name: 'Software Name',
      namePlaceholder: 'e.g. Wireshark, Process Explorer, Putty',
      vendor: 'Vendor / Developer',
      vendorPlaceholder: 'e.g. Microsoft Sysinternals, Wireshark Foundation',
      version: 'Version / Build',
      versionPlaceholder: 'e.g. 4.2.1 or Latest',
      category: 'Category',
      categoryPlaceholder: 'e.g. Diagnostics, Remote Support, Network',
      downloadLocation: 'Installer / Share Path',
      downloadLocationPlaceholder: 'e.g. \\\\NAS-SUPPORT-01\\Tools\\SysinternalsSuite.zip',
      purpose: 'Technical Purpose',
      purposePlaceholder: 'Describe when and why technicians should use this tool...',
      installNotes: 'Installation & Deployment Notes',
      installNotesPlaceholder: 'Silent flags, license key locations, or prerequisites...',
      copyInstallerPath: 'Copy Installer Path',
      copiedInstallerPath: 'Installer path copied!',
      empty: 'No software tools registered yet.',
      deleteConfirm: 'Are you sure you want to delete this software item?',
      validationError: 'Please provide both software name and category.',
    },
    sqlScripts: {
      title: 'SQL & CMD Commands',
      subtitle: 'Standardized SQL queries and CMD commands for diagnostics, health checks, and maintenance',
      badgeLabel: 'Command Library',
      queryLabel: 'Command / Query',
      sqlLabel: 'SQL Query',
      cmdLabel: 'CMD Command',
      commandTypeLabel: 'Command Type',
      allTypes: 'All',
      typeSql: 'SQL',
      typeCmd: 'CMD',
      typeSqlDesc: 'SQL Query',
      typeCmdDesc: 'CMD Command',
      addScript: 'Add SQL / CMD Command',
      editScript: 'Edit SQL / CMD Command',
      searchPlaceholder: 'Search SQL & CMD commands by title, description, code, or target system...',
      allCategories: 'All Categories',
      allRiskLevels: 'All Risk Levels',
      titleLabel: 'Title',
      titlePlaceholder: 'e.g. Check Blocking Sessions, Flush DNS Cache',
      categoryLabel: 'Category',
      categoryPlaceholder: 'e.g. Maintenance, Health Check, Networking',
      riskLevel: 'Risk Level',
      targetSystem: 'Target Database / System',
      targetSystemPlaceholder: 'e.g. MSSQL 2019+, Windows Server / CMD',
      descriptionLabel: 'Description',
      descriptionPlaceholder: 'Summary of command action and operational context...',
      sqlCode: 'SQL Query / CMD Command',
      sqlCodePlaceholder: 'SELECT * FROM sys.dm_exec_requests...',
      sqlCodePlaceholderCmd: 'ipconfig /flushdns && netsh winsock reset',
      parametersPrecautions: 'Parameters, Prerequisites & Safety Precautions',
      parametersPlaceholder: 'Prerequisites, admin privileges, rollback advice, parameter substitutions...',
      copySql: 'Copy Command',
      copiedSql: 'Command copied to clipboard!',
      riskLow: 'Low Risk (Read-Only / Safe)',
      riskMedium: 'Medium Risk (Filtered UPDATE / Config)',
      riskHigh: 'High Risk (Schema DDL / Service Restart)',
      riskCritical: 'Critical Risk (DROP / TRUNCATE / System Change)',
      empty: 'No SQL or CMD commands registered yet.',
      deleteConfirm: 'Are you sure you want to delete this command?',
      validationError: 'Please provide title, category, and command code.',
      fetchError: 'Failed to fetch SQL & CMD commands.',
      saveError: 'Failed to save command.',
      deleteError: 'Failed to delete command.',
    },
    settings: {
      title: 'Settings & Audit',
      subtitle: 'Compliance audit trail, security events, and user account management',
      badgeLabel: 'System Admin',
      tabAuditLogs: 'Audit Trail & Compliance',
      tabUsers: 'Staff User Management',
      audit: {
        searchPlaceholder: 'Search audit events by action, actor, client, or details...',
        filterAction: 'Filter Action',
        filterEntity: 'Filter Entity',
        allActions: 'All Actions',
        allEntities: 'All Entities',
        timestamp: 'Timestamp',
        actor: 'Actor / User',
        action: 'Action Performed',
        entity: 'Target Entity',
        client: 'Client Context',
        ipAddress: 'IP Address',
        details: 'Audit Payload & Changes',
        empty: 'No audit trail logs match the selected filters.',
        pageOf: 'Page {page} of {totalPages} ({total} events)',
        previous: 'Previous',
        next: 'Next',
        detailsTitle: 'Audit Trail Event Details',
        entityTypeId: 'Entity Type / ID',
        timestampUtc: 'Timestamp (UTC / Local)',
        payloadDetails: 'Payload & Event Details',
        globalNone: 'Global / None',
        systemActor: 'System',
      },
      users: {
        addUser: 'Add Staff User',
        editUser: 'Edit User Account',
        searchPlaceholder: 'Search users by name, username, or email...',
        username: 'Username',
        usernamePlaceholder: 'e.g. jdoe or ahmed.k',
        email: 'Official Email',
        emailPlaceholder: 'user@internal.domain',
        fullNameEn: 'Full Name (English)',
        fullNameEnPlaceholder: 'e.g. John Doe',
        fullNameAr: 'Full Name (Arabic)',
        fullNameArPlaceholder: 'e.g. جون دو أو أحمد خالد',
        fullNameEnAr: 'Full Name (EN / AR)',
        role: 'System Role',
        roleOptions: {
          TECHNICIAN: 'TECHNICIAN (Technician)',
          APPROVER: 'APPROVER (Authorized Approver)',
          ADMIN: 'ADMIN (Full System Administrator)',
          READ_ONLY: 'READ_ONLY (Auditor / Viewer)',
        },
        preferredLanguage: 'Language Preference',
        status: 'Account Status',
        password: 'Password',
        passwordPlaceholder: 'Min 8 characters (Argon2id)',
        newPasswordOptional: 'New Password (leave blank to keep current)',
        active: 'Active Account',
        inactive: 'Suspended / Inactive',
        toggleStatus: 'Toggle Status',
        empty: 'No user accounts found matching criteria.',
        selfDeactivationWarning: 'You cannot deactivate or demote your own administrator account.',
        metrics: 'Activity & Contributions',
        kbCount: 'KB',
        runsCount: 'Runs',
      },
    },
  },
  AR: {
    app: {
      brand: 'SupportHub',
      subtitle: 'عمليات تقنية المعلومات',
      searchPlaceholder: 'ابحث عن العملاء أو التذاكر أو التوثيق...',
    },
    nav: {
      dashboard: 'الرئيسية',
      clients: 'ملفات العملاء',
      knowledgeCenter: 'الشروحات وحلول المشاكل',
      softwareTools: 'البرامج والتطبيقات',
      sqlScripts: 'أوامر SQL و CMD',
      checklists: 'خطوات العمل والمهام',
      settings: 'الإعدادات وسجل العمليات',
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
      quickFillTitle: 'تعبئة سريعة (للقراءة فقط)',
      roleTechnician: 'فني',
      roleApprover: 'معتمد',
      roleAdmin: 'مدير النظام',
      roleViewer: 'مراقب (قراءة فقط)',
      invalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة',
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
      refresh: 'تحديث',
      description: 'الوصف',
      title: 'العنوان',
      category: 'الفئة',
      target: 'الهدف',
    },
    clients: {
      title: 'ملفات العملاء',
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
        credentials: 'كلمات المرور والحسابات',
        dataCollection: 'بيانات وتفاصيل العميل',
        checklists: 'خطوات العمل والمهام',
        networkPaths: 'مجلدات الشبكة',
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
      securityTitle: 'تنبيه أمني', securityNotice: 'يقتصر الوصول إلى كلمات المرور والحسابات على الفنيين المصرح لهم. يتم تسجيل العرض والنسخ والإنشاء والتعديل في سجل التدقيق الأمني.',
      search: 'ابحث حسب النظام أو المستخدم أو الخادم أو الغرض...', add: 'إضافة بيانات اعتماد', system: 'النظام / التطبيق',
      username: 'اسم المستخدم / الحساب', server: 'الخادم / المضيف / الرابط', purpose: 'الغرض', lastUpdated: 'آخر تحديث',
      actions: 'الإجراءات', notes: 'ملاحظات إضافية', updatedBy: 'تم التحديث بواسطة', view: 'عرض التفاصيل', edit: 'تعديل',
      empty: 'لم تتم إضافة بيانات اعتماد لهذا العميل بعد.', noMatch: 'لا توجد بيانات اعتماد مطابقة للبحث.',
      addTitle: 'إضافة كلمات مرور وحسابات جديدة', editTitle: 'تعديل كلمات المرور والحسابات', systemPlaceholder: 'مثال: نظام تخطيط موارد المؤسسة',
      usernamePlaceholder: 'مثال: erp_admin', password: 'كلمة المرور', passwordRequired: 'كلمة المرور مطلوبة عند الإضافة.',
      keepPassword: 'اترك الحقل فارغاً للاحتفاظ بكلمة المرور الحالية', serverPlaceholder: 'مثال: server.example.com أو 10.0.0.1:1433',
      purposePlaceholder: 'اشرح استخدام هذا الحساب', notesPlaceholder: 'ملاحظات تشغيلية اختيارية', cancel: 'إلغاء',
      save: 'حفظ كلمات المرور والحسابات', saving: 'جارٍ الحفظ...', reveal: 'إظهار', hide: 'إخفاء', copyUsername: 'نسخ اسم المستخدم',
      copyServer: 'نسخ المضيف', copyPassword: 'نسخ كلمة المرور', copied: 'تم النسخ', masked: 'مخفية لأسباب أمنية',
      countdown: 'سيتم الإخفاء خلال {seconds} ثانية', loadError: 'تعذر تحميل كلمات المرور والحسابات.', saveError: 'تعذر حفظ كلمات المرور والحسابات.',
      revealError: 'تعذر إظهار كلمة المرور.', close: 'إغلاق', required: 'مطلوب',
    },
    checklists: {
      libraryTitle: 'خطوات العمل والمهام', librarySubtitle: 'إجراءات موحدة لدعم العملاء بشكل متسق وقابل للتدقيق.', newTemplate: 'قالب خطوات جديد', search: 'ابحث برمز القالب أو العنوان أو الفئة...', statusFilter: 'الحالة', allStatuses: 'جميع الحالات', all: 'الكل', code: 'رمز القالب', title: 'العنوان', category: 'الفئة', version: 'أحدث إصدار', status: 'الحالة', steps: 'الخطوات', updated: 'آخر تحديث', actions: 'الإجراءات', view: 'عرض / معاينة', edit: 'تعديل', submit: 'إرسال للموافقة', review: 'مراجعة', loading: 'جارٍ تحميل قوالب خطوات المهام...', loadError: 'تعذر تحميل قوالب خطوات المهام.', saveError: 'تعذر حفظ قالب خطوات المهام.', noTemplates: 'لا توجد قوالب تطابق عوامل التصفية.', governance: 'يجب اعتماد القوالب قبل أن يستخدمها الفنيون.', draft: 'مسودة', pendingApproval: 'بانتظار الموافقة', approved: 'معتمد', rejected: 'مرفوض', returned: 'معاد للتعديل', empty: 'لم تتم إضافة خطوات بعد.', close: 'إغلاق', createdBy: 'أنشئ بواسطة', reviewedBy: 'راجعه', description: 'الوصف', approvalTitle: 'مراجعة القائمة', approve: 'موافقة', reject: 'رفض', rejectionReason: 'سبب الرفض', rejectionRequired: 'أدخل سبباً قبل رفض القائمة.', reviewSuccess: 'تم حفظ قرار المراجعة.', submitSuccess: 'تم إرسال القائمة للموافقة.',
      builderTitle: 'منشئ قالب خطوات المهام', newBuilderTitle: 'إنشاء قالب خطوات مهام', templateTitle: 'عنوان القالب', templateCode: 'رمز القالب (اختياري)', categoryRequired: 'الفئة', descriptionOptional: 'الوصف (اختياري)', addStep: 'إضافة خطوة', step: 'خطوة', stepTitle: 'عنوان الخطوة', instructions: 'التعليمات', required: 'مطلوبة', optional: 'اختيارية', moveUp: 'تحريك لأعلى', moveDown: 'تحريك لأسفل', deleteStep: 'حذف الخطوة', image: 'صورة تعليمية', uploadImage: 'رفع صورة', imageHint: 'PNG أو JPG أو WebP، بحد أقصى 10 ميغابايت. احفظ القالب قبل رفع الصور.', saveDraft: 'حفظ كمسودة', submitSave: 'حفظ وإرسال للموافقة', cancel: 'إلغاء', saving: 'جارٍ الحفظ...', stepRequired: 'أضف خطوة واحدة على الأقل مع عنوان وتعليمات.', titleRequired: 'أدخل عنوان القالب والفئة.',
      importButton: 'لصق الخطوات / استيراد سريع', importTitle: 'استيراد الخطوات بسرعة', importHint: 'الصق خطوات مرقمة أو بنقاط أو مفصولة بأسطر فارغة. السطر الأول هو العنوان وما يليه هو التعليمات.', importPlaceholder: '١. افحص الجهاز ورقم الأصل\nتحقق من الطراز والحالة المادية.\n\n٢. ثبت التحديثات\nطبق آخر تحديثات الأمان.', parseImport: 'استيراد الخطوات', importEmpty: 'الصق خطوة واحدة على الأقل للاستيراد.', optionalMarker: '(optional) / (اختياري)',
      copyAiPrompt: 'نسخ برومبت التنسيق الذكي', aiPromptCopied: 'تم النسخ!', aiPromptDesc: 'انسخ برومبت جاهز للاستخدام مع أي نموذج ذكاء اصطناعي لتحويل ملاحظاتك ومستنداتك مباشرة.',
      cancelExecution: 'إلغاء التنفيذ', cancelExecutionTitle: 'إلغاء تنفيذ خطوات العمل والمهام', cancelExecutionConfirm: 'هل أنت متأكد من رغبتك في إلغاء تنفيذ خطوات العمل والمهام هذه؟ سيتم إيقاف المتابعة.', cancelReasonLabel: 'سبب الإلغاء (اختياري)', cancelReasonPlaceholder: 'مثال: تغير نطاق العمل، أو تنفيذ مكرر، أو بطلب من العميل...', confirmCancel: 'تأكيد الإلغاء',
      deleteRun: 'حذف التنفيذ', deleteRunTitle: 'حذف تنفيذ خطوات العمل والمهام', deleteRunConfirm: 'هل أنت متأكد من حذف سجل التنفيذ هذا نهائياً؟ لا يمكن التراجع عن هذا الإجراء.', confirmDelete: 'حذف نهائي',
      cancelled: 'ملغي', cancelledReadOnly: 'تم إلغاء تنفيذ خطوات العمل والمهام هذه وهي للقراءة فقط.', cancellationReason: 'سبب الإلغاء', deleteSuccess: 'تم حذف تنفيذ خطوات العمل والمهام بنجاح.', cancelSuccess: 'تم إلغاء تنفيذ خطوات العمل والمهام بنجاح.', deleting: 'جارٍ الحذف...', cancelling: 'جارٍ الإلغاء...',
      start: 'بدء تنفيذ مهمة', startTitle: 'بدء تنفيذ مهمة جديدة', selectTemplate: 'اختر إصدار قالب معتمداً', noApproved: 'لا توجد قوالب خطوات مهام معتمدة حالياً.', ticket: 'مرجع التذكرة (اختياري)', runNotes: 'ملاحظات التنفيذ (اختياري)', startRun: 'بدء المهمة', starting: 'جارٍ البدء...', startError: 'تعذر بدء تنفيذ المهمة.',
      executionsTitle: 'تنفيذات خطوات العمل والمهام للعميل', noExecutions: 'لم يتم تنفيذ خطوات عمل ومهام لهذا العميل.', template: 'القالب', progress: 'تقدم الخطوات', started: 'تاريخ البدء', continue: 'متابعة', open: 'عرض', inProgress: 'قيد التنفيذ', completed: 'مكتملة',
      run: 'تشغيل / تنفيذ', selectClient: 'اختر عميلاً نشطاً', noActiveClients: 'لا يوجد عملاء نشطون.', recentExecutions: 'التنفيذات الأخيرة والنشطة', recentExecutionsHint: 'أحدث عمليات تنفيذ خطوات العمل والمهام لجميع العملاء.', noRecentExecutions: 'لا توجد عمليات تنفيذ حتى الآن.',
      executionTitle: 'تنفيذ خطوات العمل والمهام', backToClient: 'العودة إلى قوائم العميل', client: 'العميل', technician: 'الفني', startedAt: 'بدأت في', progressTitle: 'تقدم الإنجاز', completedCount: 'مكتملة', requiredStep: 'مطلوبة', optionalStep: 'اختيارية', pending: 'قيد الانتظار', skipped: 'متخطاة', markCompleted: 'تحديد كمكتملة', unmarkCompleted: 'إلغاء الإكمال', skip: 'تخطي', reset: 'إعادة إلى الانتظار', technicianNotes: 'ملاحظات الفني', saveNotes: 'حفظ الملاحظات', evidence: 'أدلة الإثبات', uploadEvidence: 'رفع إثبات', evidenceHint: 'PNG أو JPG أو WebP أو PDF، بحد أقصى 10 ميغابايت.', instructionImages: 'صور مرجعية', completeChecklist: 'إكمال خطوات العمل والمهام', completing: 'جارٍ الإكمال...', completedReadOnly: 'اكتملت هذه القائمة وهي للقراءة فقط.', incompleteTitle: 'الخطوات المطلوبة التي ما زالت غير مكتملة:', completeError: 'تعذر إكمال خطوات العمل والمهام.', stepSaveError: 'تعذر تحديث هذه الخطوة.', evidenceError: 'تعذر رفع الإثبات.', executionLoadError: 'تعذر تحميل تنفيذ خطوات العمل والمهام.', filename: 'الملف', versionLabel: 'الإصدار', optionalCanSkip: 'يمكن تخطي الخطوات الاختيارية.',
      countLoading: 'جارٍ تحميل عدد عمليات التنفيذ...', actionError: 'تعذر تنفيذ الإجراء. حاول مرة أخرى.', submittedBy: 'قدمه', versionCreated: 'تاريخ الإصدار', versionHistory: 'سجل الإصدارات', latest: 'الأحدث',
      readOnlyStartedBy: 'للقراءة فقط — تم بدء هذه المهمة بواسطة {name}',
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
      clients: 'ملفات العملاء',
      dataCollection: 'بيانات وتفاصيل العميل',
      new: 'سجل جديد',
      edit: 'تعديل السجل',
    },
    dashboard: {
      title: 'الرئيسية',
      subtitle: 'نظرة شاملة على العمليات الفنية، ومؤشرات البنية التحتية، وسجل الأنشطة الحية',
      kpi: {
        activeClients: 'العملاء النشطون',
        storedCredentials: 'كلمات المرور المحفوظة',
        approvedChecklists: 'قوالب خطوات المهام المعتمدة',
        pendingApprovals: 'بانتظار الموافقة',
        activeExecutions: 'تنفيذات جارية',
        completedExecutions: 'تنفيذات مكتملة',
        knowledgeArticles: 'الأدلة والمقالات',
        troubleshootingIssues: 'حلول المشاكل الفنية',
        softwareTools: 'البرامج والأدوات',
        sqlSnippets: 'أوامر SQL و CMD',
      },
      recentActivity: 'سجل الأنشطة الفنية الأخيرة',
      recentActivitySubtitle: 'أحدث العمليات التشغيلية وأحداث التدقيق المسجلة عبر النظام',
      noActivity: 'لا توجد أنشطة فنية مسجلة حالياً.',
      viewAllLogs: 'عرض سجل التدقيق الكامل',
      viewModule: 'فتح الوحدة',
    },
    networkPaths: {
      title: 'مسارات الشبكة والمشاركات',
      subtitle: 'المستودع المركزي لمشاركات ملفات UNC ومستودعات النسخ الاحتياطي ومسارات الخوادم',
      addPath: 'إضافة مسار شبكي',
      editPath: 'تعديل المسار الشبكي',
      pathTitle: 'عنوان / تسمية المسار',
      pathTitlePlaceholder: 'مثال: مشاركة النسخ الاحتياطي NAS أو قرص الأدوات',
      networkPath: 'مسار الشبكة / UNC',
      networkPathPlaceholder: 'مثال: \\\\NAS-SUPPORT-01\\Share\\Software',
      pathType: 'نوع المسار',
      username: 'الحساب المطلوب / دور الوصول',
      usernamePlaceholder: 'مثال: DOMAIN\\admin_svc أو وصول مجهول',
      description: 'الغرض وتعليمات الوصول',
      descriptionPlaceholder: 'إرشادات التشغيل أو متطلبات اتصال VPN...',
      activeStatus: 'مسار نشط',
      copySuccess: 'تم نسخ مسار الشبكة إلى الحافظة!',
      empty: 'لم يتم تسجيل مسارات شبكية لهذا العميل حتى الآن.',
      noMatch: 'لا توجد مسارات شبكية مطابقة للمعايير المحددة.',
      deleteConfirm: 'هل أنت متأكد من رغبتك في تعطيل هذا المسار الشبكي؟',
      deactivate: 'تعطيل',
      activate: 'تفعيل',
      validationError: 'يرجى إدخال عنوان المسار والمسار نفسه.',
      pathTypes: {
        UNC: 'مشاركة UNC (\\\\host\\share)',
        SMB: 'مشاركة SMB',
        NFS: 'ربط NFS',
        HTTP: 'ويب / WebDAV',
        FTP: 'FTP / SFTP',
        LOCAL: 'مسار قرص محلي',
      },
    },
    knowledge: {
      title: 'الشروحات وحلول المشاكل',
      subtitle: 'أدلة التشغيل القياسية، وإجراءات العمل الموحدة، والحلول التشخيصية المعتمدة',
      badgeLabel: 'مستودع المعرفة',
      tabGuides: 'الأدلة والمقالات',
      tabProblems: 'المشاكل والحلول',
      newEntry: 'إضافة مدخلة معرفية جديدة',
      editEntry: 'تعديل المدخلة المعرفية',
      searchPlaceholder: 'ابحث في المقالات، أو رموز الأخطاء، أو الأعراض، أو خطوات الحل...',
      allCategories: 'جميع الفئات',
      allStatuses: 'جميع الحالات',
      filterTag: 'تصفية حسب الوسم',
      author: 'الكاتب',
      reviewer: 'المراجع',
      notReviewed: 'بانتظار المراجعة',
      staffFallback: 'فريق الدعم',
      symptoms: 'الأعراض الملاحظة',
      symptomsPlaceholder: 'رسائل الخطأ الملاحظة، بلاغات المستخدمين، معرفات الأحداث...',
      possibleCauses: 'الأسباب الجذرية المحتملة',
      possibleCausesPlaceholder: 'مشاكل الإعدادات المحتملة، اختناقات الشبكة، الملفات التالفة...',
      diagnosticSteps: 'خطوات التشخيص والفحص',
      diagnosticPlaceholder: 'الأوامر، ملفات السجل، أو فحوصات التحقق الأولية...',
      resolutionSteps: 'خطوات المعالجة خطوة بخطوة',
      resolutionPlaceholder: 'خطوات المعالجة الدقيقة وأوامر التحقق بعد الإصلاح...',
      affectedSystem: 'النظام / التقنية المتأثرة',
      affectedSystemPlaceholder: 'مثال: Windows Server 2022, Microsoft SQL 2019, Exchange Online',
      summary: 'الملخص التنفيذي',
      summaryPlaceholder: 'ملخص موجز لهذا المستند المعرفي...',
      content: 'محتوى المقالة (Markdown)',
      contentPlaceholder: 'الإجراءات خطوة بخطوة، المواصفات الفنية، وتفاصيل الإعداد...',
      titleLabel: 'العنوان',
      titlePlaceholder: 'مثال: كيفية إعداد موجهات DNS أو معالجة فشل مزامنة Outlook',
      categoryLabel: 'الفئة',
      categoryPlaceholder: 'مثال: Active Directory، الشبكات، SQL Server',
      statusLabel: 'الحالة',
      tags: 'الوسوم (مفصولة بفواصل)',
      tagsPlaceholder: 'مثال: active-directory, dns, sql-server',
      emptyGuides: 'لم يتم العثور على أي أدلة أو مقالات.',
      emptyProblems: 'لم يتم العثور على أي حلول للمشاكل الفنية.',
      published: 'منشور',
      draft: 'مسودة',
      archived: 'مؤرشف',
      deleteConfirm: 'هل أنت متأكد من رغبتك في حذف هذه المدخلة المعرفية؟',
      validationError: 'يرجى إدخال العنوان والفئة.',
    },
    software: {
      title: 'البرامج والتطبيقات',
      subtitle: 'وسائط التثبيت المعتمدة، وأدوات الفحص والتشخيص، والحزم البرمجية المصرح بها',
      badgeLabel: 'صندوق الأدوات',
      addSoftware: 'إضافة برنامج / أداة',
      editSoftware: 'تعديل بيانات البرنامج',
      searchPlaceholder: 'ابحث باسم البرنامج، أو المطور، أو الفئة، أو الغرض...',
      allCategories: 'جميع الفئات',
      name: 'اسم البرنامج',
      namePlaceholder: 'مثال: Wireshark, Process Explorer, Putty',
      vendor: 'الشركة المطورة / المصدر',
      vendorPlaceholder: 'مثال: Microsoft Sysinternals, Wireshark Foundation',
      version: 'الإصدار / البناء',
      versionPlaceholder: 'مثال: 4.2.1 أو Latest',
      category: 'الفئة',
      categoryPlaceholder: 'مثال: التشخيص، الدعم عن بُعد، الشبكات',
      downloadLocation: 'مسار التثبيت / المشاركة',
      downloadLocationPlaceholder: 'مثال: \\\\NAS-SUPPORT-01\\Tools\\SysinternalsSuite.zip',
      purpose: 'الغرض الفني',
      purposePlaceholder: 'اشرح متى ولماذا يستخدم الفنيون هذه الأداة...',
      installNotes: 'ملاحظات التثبيت والنشر',
      installNotesPlaceholder: 'خيارات التثبيت الصامت، مواقع مفاتيح الترخيص، أو المتطلبات المسبقة...',
      copyInstallerPath: 'نسخ مسار المثبت',
      copiedInstallerPath: 'تم نسخ مسار المثبت!',
      empty: 'لم يتم تسجيل برامج أو أدوات حتى الآن.',
      deleteConfirm: 'هل أنت متأكد من رغبتك في حذف هذا البرنامج؟',
      validationError: 'يرجى إدخال اسم البرنامج والفئة.',
    },
    sqlScripts: {
      title: 'أوامر SQL و CMD',
      subtitle: 'قوالب استعلامات SQL وأوامر CMD الموحدة للفحص، والصيانة الدورية، والتشخيص',
      badgeLabel: 'مكتبة الأوامر',
      queryLabel: 'الأمر / الاستعلام',
      sqlLabel: 'استعلام SQL',
      cmdLabel: 'أمر CMD',
      commandTypeLabel: 'نوع الأمر',
      allTypes: 'الكل',
      typeSql: 'SQL',
      typeCmd: 'CMD',
      typeSqlDesc: 'استعلام SQL',
      typeCmdDesc: 'أمر موجه الأوامر (CMD)',
      addScript: 'إضافة أمر SQL / CMD',
      editScript: 'تعديل أمر SQL / CMD',
      searchPlaceholder: 'ابحث في أوامر SQL و CMD بالعنوان، أو الوصف، أو الكود، أو النظام المستهدف...',
      allCategories: 'جميع الفئات',
      allRiskLevels: 'جميع مستويات الخطورة',
      titleLabel: 'العنوان',
      titlePlaceholder: 'مثال: فحص الجلسات المحظورة، مسح ذاكرة DNS',
      categoryLabel: 'الفئة',
      categoryPlaceholder: 'مثال: الصيانة، فحص السلامة، الشبكات',
      riskLevel: 'مستوى الخطورة',
      targetSystem: 'قاعدة البيانات / النظام المستهدف',
      targetSystemPlaceholder: 'مثال: MSSQL 2019+, Windows Server / CMD',
      descriptionLabel: 'الوصف',
      descriptionPlaceholder: 'ملخص عمل الأمر والسياق التشغيلي...',
      sqlCode: 'كود الأمر / استعلام SQL',
      sqlCodePlaceholder: 'SELECT * FROM sys.dm_exec_requests...',
      sqlCodePlaceholderCmd: 'ipconfig /flushdns && netsh winsock reset',
      parametersPrecautions: 'المعلمات، والمتطلبات المسبقة، واحتياطات الأمان',
      parametersPlaceholder: 'المتطلبات المسبقة، صلاحيات المسؤول، نصائح التراجع، استبدال المعلمات...',
      copySql: 'نسخ الأمر',
      copiedSql: 'تم نسخ الأمر إلى الحافظة!',
      riskLow: 'خطورة منخفضة (قراءة فقط / آمن)',
      riskMedium: 'خطورة متوسطة (تعديل محدود / إعدادات)',
      riskHigh: 'خطورة عالية (تعديل الهيكل / إعادة تشغيل خدمة)',
      riskCritical: 'خطورة حرجة (حذف شامل / تغيير جذري بالنظام)',
      empty: 'لم يتم تسجيل أوامر SQL أو CMD حتى الآن.',
      deleteConfirm: 'هل أنت متأكد من رغبتك في حذف هذا الأمر؟',
      validationError: 'يرجى إدخال العنوان والفئة وكود الأمر.',
      fetchError: 'تعذر تحميل أوامر SQL و CMD.',
      saveError: 'تعذر حفظ الأمر.',
      deleteError: 'تعذر حذف الأمر.',
    },
    settings: {
      title: 'الإعدادات وسجل العمليات',
      subtitle: 'سجل التدقيق والامتثال، والأحداث الأمنية، وإدارة حسابات المستخدمين',
      badgeLabel: 'إدارة النظام',
      tabAuditLogs: 'سجل التدقيق والامتثال',
      tabUsers: 'إدارة حسابات الفريق',
      audit: {
        searchPlaceholder: 'ابحث في أحداث التدقيق بالإجراء، أو المستخدم، أو العميل، أو التفاصيل...',
        filterAction: 'تصفية حسب الإجراء',
        filterEntity: 'تصفية حسب الكيان',
        allActions: 'جميع الإجراءات',
        allEntities: 'جميع الكيانات',
        timestamp: 'التوقيت',
        actor: 'المستخدم / المنفذ',
        action: 'الإجراء المنفذ',
        entity: 'الكيان المستهدف',
        client: 'سياق العميل',
        ipAddress: 'عنوان IP',
        details: 'بيانات الحمولة والتغييرات',
        empty: 'لا توجد سجلات تدقيق مطابقة للفلاتر المحددة.',
        pageOf: 'صفحة {page} من {totalPages} (إجمالي {total} حدث)',
        previous: 'السابق',
        next: 'التالي',
        detailsTitle: 'تفاصيل حدث سجل التدقيق',
        entityTypeId: 'نوع الكيان / المعرف',
        timestampUtc: 'التوقيت (UTC / المحلي)',
        payloadDetails: 'بيانات الحمولة وتفاصيل الحدث',
        globalNone: 'عام / لا يوجد',
        systemActor: 'النظام',
      },
      users: {
        addUser: 'إضافة مستخدم جديد',
        editUser: 'تعديل بيانات الحساب',
        searchPlaceholder: 'ابحث عن المستخدمين بالاسم، أو اسم المستخدم، أو البريد...',
        username: 'اسم المستخدم',
        usernamePlaceholder: 'مثال: jdoe أو ahmed.k',
        email: 'البريد الإلكتروني الرسمي',
        emailPlaceholder: 'user@internal.domain',
        fullNameEn: 'الاسم الكامل (بالإنجليزية)',
        fullNameEnPlaceholder: 'مثال: John Doe',
        fullNameAr: 'الاسم الكامل (بالعربية)',
        fullNameArPlaceholder: 'مثال: جون دو أو أحمد خالد',
        fullNameEnAr: 'الاسم الكامل (EN / AR)',
        role: 'الدور في النظام',
        roleOptions: {
          TECHNICIAN: 'فني دعم (TECHNICIAN)',
          APPROVER: 'معتمد إجراءات (APPROVER)',
          ADMIN: 'مدير نظام كامل (ADMIN)',
          READ_ONLY: 'مراقب / قراءة فقط (READ_ONLY)',
        },
        preferredLanguage: 'اللغة المفضلة',
        status: 'حالة الحساب',
        password: 'كلمة المرور',
        passwordPlaceholder: '8 أحرف على الأقل (Argon2id)',
        newPasswordOptional: 'كلمة المرور الجديدة (اتركها فارغة للاحتفاظ بالحالية)',
        active: 'حساب نشط',
        inactive: 'معلق / غير نشط',
        toggleStatus: 'تبديل الحالة',
        empty: 'لم يتم العثور على حسابات مستخدمين مطابقة.',
        selfDeactivationWarning: 'لا يمكنك تعطيل حسابك الإداري الخاص أو تغيير دوره.',
        metrics: 'النشاط والمساهمات',
        kbCount: 'مقالات',
        runsCount: 'تشغيلات',
      },
    },
  },
};

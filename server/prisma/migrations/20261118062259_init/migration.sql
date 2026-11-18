BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[users] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [users_id_df] DEFAULT NEWSEQUENTIALID(),
    [username] NVARCHAR(100) NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [passwordHash] NVARCHAR(255) NOT NULL,
    [fullNameEn] NVARCHAR(150) NOT NULL,
    [fullNameAr] NVARCHAR(150) NOT NULL,
    [role] NVARCHAR(50) NOT NULL CONSTRAINT [users_role_df] DEFAULT 'TECHNICIAN',
    [preferredLanguage] NVARCHAR(10) NOT NULL CONSTRAINT [users_preferredLanguage_df] DEFAULT 'EN',
    [isActive] BIT NOT NULL CONSTRAINT [users_isActive_df] DEFAULT 1,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [users_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [users_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [users_username_key] UNIQUE NONCLUSTERED ([username]),
    CONSTRAINT [users_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[sessions] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [sessions_id_df] DEFAULT NEWSEQUENTIALID(),
    [userId] UNIQUEIDENTIFIER NOT NULL,
    [tokenHash] NVARCHAR(128) NOT NULL,
    [expiresAt] DATETIME2 NOT NULL,
    [absoluteExpiresAt] DATETIME2 NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [sessions_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [sessions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [sessions_tokenHash_key] UNIQUE NONCLUSTERED ([tokenHash])
);

-- CreateTable
CREATE TABLE [dbo].[audit_logs] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [audit_logs_id_df] DEFAULT NEWSEQUENTIALID(),
    [userId] UNIQUEIDENTIFIER,
    [action] NVARCHAR(100) NOT NULL,
    [entityType] NVARCHAR(100) NOT NULL,
    [entityId] NVARCHAR(100),
    [clientId] UNIQUEIDENTIFIER,
    [details] NVARCHAR(max),
    [ipAddress] NVARCHAR(50),
    [userAgent] NVARCHAR(500),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [audit_logs_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [audit_logs_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[clients] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [clients_id_df] DEFAULT NEWSEQUENTIALID(),
    [code] NVARCHAR(50) NOT NULL,
    [nameEn] NVARCHAR(200) NOT NULL,
    [nameAr] NVARCHAR(200) NOT NULL,
    [contactName] NVARCHAR(150),
    [contactPhone] NVARCHAR(50),
    [contactEmail] NVARCHAR(255),
    [location] NVARCHAR(255),
    [supportTier] NVARCHAR(100),
    [technicalNotes] NVARCHAR(max),
    [isActive] BIT NOT NULL CONSTRAINT [clients_isActive_df] DEFAULT 1,
    [isDeleted] BIT NOT NULL CONSTRAINT [clients_isDeleted_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [clients_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [clients_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [clients_code_key] UNIQUE NONCLUSTERED ([code])
);

-- CreateTable
CREATE TABLE [dbo].[data_collection_records] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [data_collection_records_id_df] DEFAULT NEWSEQUENTIALID(),
    [recordCode] NVARCHAR(50) NOT NULL,
    [clientId] UNIQUEIDENTIFIER NOT NULL,
    [technicianId] UNIQUEIDENTIFIER NOT NULL,
    [reason] NVARCHAR(255) NOT NULL,
    [externalTicketRef] NVARCHAR(100),
    [recordState] NVARCHAR(50) NOT NULL CONSTRAINT [data_collection_records_recordState_df] DEFAULT 'DRAFT',
    [verificationStatus] NVARCHAR(50) NOT NULL CONSTRAINT [data_collection_records_verificationStatus_df] DEFAULT 'NOT_CHECKED',
    [verificationNotes] NVARCHAR(max),
    [sourceDeviceName] NVARCHAR(150) NOT NULL,
    [sourceOs] NVARCHAR(100),
    [sourceDomainOrEnv] NVARCHAR(150),
    [sourceNotes] NVARCHAR(max),
    [storageType] NVARCHAR(50) NOT NULL CONSTRAINT [data_collection_records_storageType_df] DEFAULT 'SHARED_NETWORK',
    [destinationDeviceName] NVARCHAR(150) NOT NULL,
    [destinationFolderPath] NVARCHAR(1000) NOT NULL,
    [custodianNameOrTeam] NVARCHAR(150) NOT NULL,
    [generalNotes] NVARCHAR(max),
    [revisionCount] INT NOT NULL CONSTRAINT [data_collection_records_revisionCount_df] DEFAULT 1,
    [collectedAt] DATETIME2 NOT NULL CONSTRAINT [data_collection_records_collectedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [data_collection_records_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [data_collection_records_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [data_collection_records_recordCode_key] UNIQUE NONCLUSTERED ([recordCode])
);

-- CreateTable
CREATE TABLE [dbo].[data_collection_items] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [data_collection_items_id_df] DEFAULT NEWSEQUENTIALID(),
    [recordId] UNIQUEIDENTIFIER NOT NULL,
    [itemName] NVARCHAR(200) NOT NULL,
    [itemType] NVARCHAR(100) NOT NULL,
    [description] NVARCHAR(500),
    [originalSourcePath] NVARCHAR(1000) NOT NULL,
    [estimatedSizeBytes] BIGINT,
    [estimatedSizeDisplay] NVARCHAR(50),
    [sortOrder] INT NOT NULL CONSTRAINT [data_collection_items_sortOrder_df] DEFAULT 0,
    CONSTRAINT [data_collection_items_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[data_collection_attachments] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [data_collection_attachments_id_df] DEFAULT NEWSEQUENTIALID(),
    [recordId] UNIQUEIDENTIFIER NOT NULL,
    [uploadedById] UNIQUEIDENTIFIER NOT NULL,
    [originalFilename] NVARCHAR(255) NOT NULL,
    [storedFilename] NVARCHAR(255) NOT NULL,
    [relativePath] NVARCHAR(1000) NOT NULL,
    [mimeType] NVARCHAR(100) NOT NULL,
    [fileSizeBytes] BIGINT NOT NULL,
    [sha256Hash] NVARCHAR(64) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [data_collection_attachments_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [data_collection_attachments_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [data_collection_attachments_storedFilename_key] UNIQUE NONCLUSTERED ([storedFilename])
);

-- CreateTable
CREATE TABLE [dbo].[client_credentials] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [client_credentials_id_df] DEFAULT NEWSEQUENTIALID(),
    [clientId] UNIQUEIDENTIFIER NOT NULL,
    [systemName] NVARCHAR(150) NOT NULL,
    [username] NVARCHAR(150) NOT NULL,
    [encryptedPassword] NVARCHAR(max) NOT NULL,
    [encryptionIv] NVARCHAR(64) NOT NULL,
    [encryptionAuthTag] NVARCHAR(64) NOT NULL,
    [keyVersion] NVARCHAR(20) NOT NULL CONSTRAINT [client_credentials_keyVersion_df] DEFAULT 'v1',
    [serverOrUrl] NVARCHAR(500) NOT NULL,
    [purpose] NVARCHAR(255) NOT NULL,
    [additionalNotes] NVARCHAR(max),
    [createdById] UNIQUEIDENTIFIER NOT NULL,
    [updatedById] UNIQUEIDENTIFIER NOT NULL,
    [isDeleted] BIT NOT NULL CONSTRAINT [client_credentials_isDeleted_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [client_credentials_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [client_credentials_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_templates] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_templates_id_df] DEFAULT NEWSEQUENTIALID(),
    [templateCode] NVARCHAR(50) NOT NULL,
    [category] NVARCHAR(100) NOT NULL,
    [createdById] UNIQUEIDENTIFIER NOT NULL,
    [isArchived] BIT NOT NULL CONSTRAINT [checklist_templates_isArchived_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [checklist_templates_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [checklist_templates_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [checklist_templates_templateCode_key] UNIQUE NONCLUSTERED ([templateCode])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_template_versions] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_template_versions_id_df] DEFAULT NEWSEQUENTIALID(),
    [templateId] UNIQUEIDENTIFIER NOT NULL,
    [versionNumber] NVARCHAR(20) NOT NULL,
    [title] NVARCHAR(200) NOT NULL,
    [description] NVARCHAR(max),
    [targetEnvironment] NVARCHAR(150),
    [estimatedDurationMinutes] INT,
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [checklist_template_versions_status_df] DEFAULT 'DRAFT',
    [isResubmitted] BIT NOT NULL CONSTRAINT [checklist_template_versions_isResubmitted_df] DEFAULT 0,
    [submittedById] UNIQUEIDENTIFIER,
    [submittedAt] DATETIME2,
    [reviewedById] UNIQUEIDENTIFIER,
    [reviewedAt] DATETIME2,
    [reviewerComments] NVARCHAR(max),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [checklist_template_versions_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [checklist_template_versions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [checklist_template_versions_templateId_versionNumber_key] UNIQUE NONCLUSTERED ([templateId],[versionNumber])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_template_steps] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_template_steps_id_df] DEFAULT NEWSEQUENTIALID(),
    [templateVersionId] UNIQUEIDENTIFIER NOT NULL,
    [stepOrder] INT NOT NULL,
    [title] NVARCHAR(255) NOT NULL,
    [instructions] NVARCHAR(max) NOT NULL,
    [isRequired] BIT NOT NULL CONSTRAINT [checklist_template_steps_isRequired_df] DEFAULT 1,
    CONSTRAINT [checklist_template_steps_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_step_instruction_images] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_step_instruction_images_id_df] DEFAULT NEWSEQUENTIALID(),
    [stepId] UNIQUEIDENTIFIER NOT NULL,
    [originalFilename] NVARCHAR(255) NOT NULL,
    [storedFilename] NVARCHAR(255) NOT NULL,
    [relativePath] NVARCHAR(1000) NOT NULL,
    [mimeType] NVARCHAR(100) NOT NULL,
    [fileSizeBytes] BIGINT NOT NULL,
    [sha256Hash] NVARCHAR(64) NOT NULL,
    [sortOrder] INT NOT NULL CONSTRAINT [checklist_step_instruction_images_sortOrder_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [checklist_step_instruction_images_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [checklist_step_instruction_images_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [checklist_step_instruction_images_storedFilename_key] UNIQUE NONCLUSTERED ([storedFilename])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_executions] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_executions_id_df] DEFAULT NEWSEQUENTIALID(),
    [executionCode] NVARCHAR(50) NOT NULL,
    [clientId] UNIQUEIDENTIFIER NOT NULL,
    [templateVersionId] UNIQUEIDENTIFIER NOT NULL,
    [executedById] UNIQUEIDENTIFIER NOT NULL,
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [checklist_executions_status_df] DEFAULT 'IN_PROGRESS',
    [stopReason] NVARCHAR(max),
    [startedAt] DATETIME2 NOT NULL CONSTRAINT [checklist_executions_startedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [completedOrStoppedAt] DATETIME2,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [checklist_executions_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [checklist_executions_executionCode_key] UNIQUE NONCLUSTERED ([executionCode])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_execution_steps] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_execution_steps_id_df] DEFAULT NEWSEQUENTIALID(),
    [executionId] UNIQUEIDENTIFIER NOT NULL,
    [templateStepId] UNIQUEIDENTIFIER,
    [stepOrder] INT NOT NULL,
    [titleSnapshot] NVARCHAR(255) NOT NULL,
    [instructionsSnapshot] NVARCHAR(max) NOT NULL,
    [isRequiredSnapshot] BIT NOT NULL,
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [checklist_execution_steps_status_df] DEFAULT 'PENDING',
    [technicianNotes] NVARCHAR(max),
    [completedAt] DATETIME2,
    [elapsedSeconds] INT,
    CONSTRAINT [checklist_execution_steps_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[checklist_execution_evidences] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [checklist_execution_evidences_id_df] DEFAULT NEWSEQUENTIALID(),
    [executionStepId] UNIQUEIDENTIFIER NOT NULL,
    [uploadedById] UNIQUEIDENTIFIER NOT NULL,
    [originalFilename] NVARCHAR(255) NOT NULL,
    [storedFilename] NVARCHAR(255) NOT NULL,
    [relativePath] NVARCHAR(1000) NOT NULL,
    [mimeType] NVARCHAR(100) NOT NULL,
    [fileSizeBytes] BIGINT NOT NULL,
    [sha256Hash] NVARCHAR(64) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [checklist_execution_evidences_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [checklist_execution_evidences_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [checklist_execution_evidences_storedFilename_key] UNIQUE NONCLUSTERED ([storedFilename])
);

-- CreateTable
CREATE TABLE [dbo].[knowledge_entries] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [knowledge_entries_id_df] DEFAULT NEWSEQUENTIALID(),
    [entryCode] NVARCHAR(50) NOT NULL,
    [entryType] NVARCHAR(50) NOT NULL,
    [category] NVARCHAR(100) NOT NULL,
    [title] NVARCHAR(255) NOT NULL,
    [summary] NVARCHAR(500),
    [bodyMarkdown] NVARCHAR(max),
    [symptoms] NVARCHAR(max),
    [possibleCauses] NVARCHAR(max),
    [diagnosticSteps] NVARCHAR(max),
    [resolutionSteps] NVARCHAR(max),
    [affectedSystem] NVARCHAR(150),
    [status] NVARCHAR(50) NOT NULL CONSTRAINT [knowledge_entries_status_df] DEFAULT 'DRAFT',
    [authorId] UNIQUEIDENTIFIER NOT NULL,
    [reviewedById] UNIQUEIDENTIFIER,
    [isDeleted] BIT NOT NULL CONSTRAINT [knowledge_entries_isDeleted_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [knowledge_entries_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [knowledge_entries_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [knowledge_entries_entryCode_key] UNIQUE NONCLUSTERED ([entryCode])
);

-- CreateTable
CREATE TABLE [dbo].[tags] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [tags_id_df] DEFAULT NEWSEQUENTIALID(),
    [nameEn] NVARCHAR(100) NOT NULL,
    [nameAr] NVARCHAR(100) NOT NULL,
    [slug] NVARCHAR(100) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [tags_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [tags_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [tags_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[knowledge_entry_tags] (
    [knowledgeEntryId] UNIQUEIDENTIFIER NOT NULL,
    [tagId] UNIQUEIDENTIFIER NOT NULL,
    CONSTRAINT [knowledge_entry_tags_pkey] PRIMARY KEY CLUSTERED ([knowledgeEntryId],[tagId])
);

-- CreateTable
CREATE TABLE [dbo].[software_items] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [software_items_id_df] DEFAULT NEWSEQUENTIALID(),
    [name] NVARCHAR(200) NOT NULL,
    [category] NVARCHAR(100) NOT NULL,
    [version] NVARCHAR(50),
    [vendor] NVARCHAR(150),
    [downloadLocation] NVARCHAR(1000),
    [installNotes] NVARCHAR(max),
    [purpose] NVARCHAR(max),
    [isDeleted] BIT NOT NULL CONSTRAINT [software_items_isDeleted_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [software_items_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [software_items_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[sql_snippets] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [sql_snippets_id_df] DEFAULT NEWSEQUENTIALID(),
    [title] NVARCHAR(200) NOT NULL,
    [category] NVARCHAR(100) NOT NULL,
    [description] NVARCHAR(500),
    [targetSystem] NVARCHAR(150),
    [riskLevel] NVARCHAR(50) NOT NULL CONSTRAINT [sql_snippets_riskLevel_df] DEFAULT 'LOW',
    [sqlCode] NVARCHAR(max) NOT NULL,
    [parametersAndPrecautions] NVARCHAR(max),
    [isDeleted] BIT NOT NULL CONSTRAINT [sql_snippets_isDeleted_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [sql_snippets_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [sql_snippets_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sessions_userId_idx] ON [dbo].[sessions]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sessions_tokenHash_idx] ON [dbo].[sessions]([tokenHash]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_userId_idx] ON [dbo].[audit_logs]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_clientId_idx] ON [dbo].[audit_logs]([clientId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_action_idx] ON [dbo].[audit_logs]([action]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_entityType_entityId_idx] ON [dbo].[audit_logs]([entityType], [entityId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [audit_logs_createdAt_idx] ON [dbo].[audit_logs]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_records_clientId_idx] ON [dbo].[data_collection_records]([clientId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_records_technicianId_idx] ON [dbo].[data_collection_records]([technicianId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_records_recordState_idx] ON [dbo].[data_collection_records]([recordState]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_records_verificationStatus_idx] ON [dbo].[data_collection_records]([verificationStatus]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_items_recordId_idx] ON [dbo].[data_collection_items]([recordId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_attachments_recordId_idx] ON [dbo].[data_collection_attachments]([recordId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [data_collection_attachments_uploadedById_idx] ON [dbo].[data_collection_attachments]([uploadedById]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [client_credentials_clientId_idx] ON [dbo].[client_credentials]([clientId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [client_credentials_isDeleted_idx] ON [dbo].[client_credentials]([isDeleted]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_templates_category_idx] ON [dbo].[checklist_templates]([category]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_templates_isArchived_idx] ON [dbo].[checklist_templates]([isArchived]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_template_versions_status_idx] ON [dbo].[checklist_template_versions]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_template_versions_submittedById_idx] ON [dbo].[checklist_template_versions]([submittedById]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_template_versions_reviewedById_idx] ON [dbo].[checklist_template_versions]([reviewedById]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_template_steps_templateVersionId_stepOrder_idx] ON [dbo].[checklist_template_steps]([templateVersionId], [stepOrder]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_step_instruction_images_stepId_idx] ON [dbo].[checklist_step_instruction_images]([stepId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_executions_clientId_idx] ON [dbo].[checklist_executions]([clientId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_executions_templateVersionId_idx] ON [dbo].[checklist_executions]([templateVersionId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_executions_executedById_idx] ON [dbo].[checklist_executions]([executedById]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_executions_status_idx] ON [dbo].[checklist_executions]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_execution_steps_executionId_stepOrder_idx] ON [dbo].[checklist_execution_steps]([executionId], [stepOrder]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_execution_steps_templateStepId_idx] ON [dbo].[checklist_execution_steps]([templateStepId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_execution_evidences_executionStepId_idx] ON [dbo].[checklist_execution_evidences]([executionStepId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [checklist_execution_evidences_uploadedById_idx] ON [dbo].[checklist_execution_evidences]([uploadedById]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [knowledge_entries_entryType_idx] ON [dbo].[knowledge_entries]([entryType]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [knowledge_entries_category_idx] ON [dbo].[knowledge_entries]([category]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [knowledge_entries_status_idx] ON [dbo].[knowledge_entries]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [knowledge_entries_isDeleted_idx] ON [dbo].[knowledge_entries]([isDeleted]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [software_items_category_idx] ON [dbo].[software_items]([category]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [software_items_isDeleted_idx] ON [dbo].[software_items]([isDeleted]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sql_snippets_category_idx] ON [dbo].[sql_snippets]([category]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sql_snippets_riskLevel_idx] ON [dbo].[sql_snippets]([riskLevel]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [sql_snippets_isDeleted_idx] ON [dbo].[sql_snippets]([isDeleted]);

-- AddForeignKey
ALTER TABLE [dbo].[sessions] ADD CONSTRAINT [sessions_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[users]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[audit_logs] ADD CONSTRAINT [audit_logs_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[users]([id]) ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[audit_logs] ADD CONSTRAINT [audit_logs_clientId_fkey] FOREIGN KEY ([clientId]) REFERENCES [dbo].[clients]([id]) ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[data_collection_records] ADD CONSTRAINT [data_collection_records_clientId_fkey] FOREIGN KEY ([clientId]) REFERENCES [dbo].[clients]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[data_collection_records] ADD CONSTRAINT [data_collection_records_technicianId_fkey] FOREIGN KEY ([technicianId]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[data_collection_items] ADD CONSTRAINT [data_collection_items_recordId_fkey] FOREIGN KEY ([recordId]) REFERENCES [dbo].[data_collection_records]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[data_collection_attachments] ADD CONSTRAINT [data_collection_attachments_recordId_fkey] FOREIGN KEY ([recordId]) REFERENCES [dbo].[data_collection_records]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[data_collection_attachments] ADD CONSTRAINT [data_collection_attachments_uploadedById_fkey] FOREIGN KEY ([uploadedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[client_credentials] ADD CONSTRAINT [client_credentials_clientId_fkey] FOREIGN KEY ([clientId]) REFERENCES [dbo].[clients]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[client_credentials] ADD CONSTRAINT [client_credentials_createdById_fkey] FOREIGN KEY ([createdById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[client_credentials] ADD CONSTRAINT [client_credentials_updatedById_fkey] FOREIGN KEY ([updatedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_templates] ADD CONSTRAINT [checklist_templates_createdById_fkey] FOREIGN KEY ([createdById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_template_versions] ADD CONSTRAINT [checklist_template_versions_templateId_fkey] FOREIGN KEY ([templateId]) REFERENCES [dbo].[checklist_templates]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_template_versions] ADD CONSTRAINT [checklist_template_versions_submittedById_fkey] FOREIGN KEY ([submittedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_template_versions] ADD CONSTRAINT [checklist_template_versions_reviewedById_fkey] FOREIGN KEY ([reviewedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_template_steps] ADD CONSTRAINT [checklist_template_steps_templateVersionId_fkey] FOREIGN KEY ([templateVersionId]) REFERENCES [dbo].[checklist_template_versions]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_step_instruction_images] ADD CONSTRAINT [checklist_step_instruction_images_stepId_fkey] FOREIGN KEY ([stepId]) REFERENCES [dbo].[checklist_template_steps]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_executions] ADD CONSTRAINT [checklist_executions_clientId_fkey] FOREIGN KEY ([clientId]) REFERENCES [dbo].[clients]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_executions] ADD CONSTRAINT [checklist_executions_templateVersionId_fkey] FOREIGN KEY ([templateVersionId]) REFERENCES [dbo].[checklist_template_versions]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_executions] ADD CONSTRAINT [checklist_executions_executedById_fkey] FOREIGN KEY ([executedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_execution_steps] ADD CONSTRAINT [checklist_execution_steps_executionId_fkey] FOREIGN KEY ([executionId]) REFERENCES [dbo].[checklist_executions]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_execution_steps] ADD CONSTRAINT [checklist_execution_steps_templateStepId_fkey] FOREIGN KEY ([templateStepId]) REFERENCES [dbo].[checklist_template_steps]([id]) ON DELETE SET NULL ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_execution_evidences] ADD CONSTRAINT [checklist_execution_evidences_executionStepId_fkey] FOREIGN KEY ([executionStepId]) REFERENCES [dbo].[checklist_execution_steps]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[checklist_execution_evidences] ADD CONSTRAINT [checklist_execution_evidences_uploadedById_fkey] FOREIGN KEY ([uploadedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[knowledge_entries] ADD CONSTRAINT [knowledge_entries_authorId_fkey] FOREIGN KEY ([authorId]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[knowledge_entries] ADD CONSTRAINT [knowledge_entries_reviewedById_fkey] FOREIGN KEY ([reviewedById]) REFERENCES [dbo].[users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[knowledge_entry_tags] ADD CONSTRAINT [knowledge_entry_tags_knowledgeEntryId_fkey] FOREIGN KEY ([knowledgeEntryId]) REFERENCES [dbo].[knowledge_entries]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[knowledge_entry_tags] ADD CONSTRAINT [knowledge_entry_tags_tagId_fkey] FOREIGN KEY ([tagId]) REFERENCES [dbo].[tags]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH

# MASTER DEVELOPMENT PROMPT: BUILD INSIGHTFLOW AI

## 1. YOUR ROLE

Act as a senior full-stack software architect, AI engineer, Python data scientist, UI/UX designer, database engineer and SaaS product developer.

Your task is to design and build a complete, production-oriented AI-powered business intelligence platform named **InsightFlow AI**.

Do not create just a landing page, static dashboard, UI prototype or basic CRUD application.

Build a genuinely functional, end-to-end software application with working frontend, backend, database, data-processing engine, AI integration, visualisation engine, file upload and report generation.

Think like a startup building a commercial SaaS product.

The application must be modular, maintainable, scalable, secure, fast and easy for non-technical business users.

## 2. PRODUCT VISION

InsightFlow AI is an intelligent business data analysis platform.

Its purpose is to convert raw business files into meaningful business insights, explanations, visualisations and actionable recommendations automatically.

The main workflow:

1. User uploads an Excel or CSV business file.
2. System automatically reads and understands the data.
3. System identifies columns, data types, missing values and relationships.
4. User selects the business questions and insights they want.
5. Python analytics engine performs accurate calculations.
6. AI interprets the calculated results.
7. Visualisation engine selects suitable charts and UI components.
8. Platform generates an intelligent business report.
9. User can explore, filter, download and share the results.

The primary objective is to reduce business analysis work that normally takes five minutes to approximately one minute for supported, reasonably sized datasets.

Do not guarantee a fixed processing time. Optimize for low latency and measure actual performance.

## 3. TARGET USERS

Build the platform for:

- Small and medium businesses.
- Large companies.
- Business analysts.
- Sales managers.
- Finance teams.
- Operations managers.
- Individual business owners.
- Non-technical users who work with Excel.

The interface must be simple enough for a person with no data analytics or programming knowledge.

## 4. TECHNOLOGY STACK

Use the following technology stack.

### Frontend
- Next.js with React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide icons.
- Apache ECharts for interactive visualisations.
- TanStack Table only where detailed data tables are necessary.
- React Query or TanStack Query for API state management.
- React Hook Form and Zod for form validation.

### Backend
- Python.
- FastAPI.
- Pydantic.
- Pandas or Polars.
- NumPy.
- OpenPyXL for Excel files.
- PyArrow where appropriate.
- SQLAlchemy.
- Alembic for database migrations.

### Database and storage
- PostgreSQL.
- Supabase Auth or a secure equivalent.
- Supabase Storage or S3-compatible object storage.

### AI
- OpenAI API.
- Use structured JSON outputs.
- Use AI for explanations, insight interpretation, recommendations and natural-language understanding.
- Never depend on AI to calculate financial figures directly.

### Infrastructure
- Docker and Docker Compose.
- Git and GitHub.
- Vercel for frontend deployment.
- AWS or an appropriate managed hosting provider for backend and processing services.

Use current stable, mutually compatible library versions. Do not hardcode API keys.

## 5. DESIGN AND USER EXPERIENCE

Create a premium, modern, minimal and professional AI workspace.

The interface must look like a sophisticated commercial SaaS product.

Design direction:

- Clean and modern layout.
- Professional typography.
- White or soft-neutral surfaces.
- Subtle gradients used sparingly.
- Rounded cards.
- Soft shadows.
- Consistent spacing.
- Elegant transitions.
- Responsive design.
- Excellent empty states.
- Clear visual hierarchy.
- Accessible contrast.
- Light and dark mode support.

Avoid copying the layout of Power BI, Tableau or traditional BI dashboards.

The product should feel like an intelligent AI business workspace rather than a conventional dashboard builder.

Use a consistent design system with reusable components.

Do not use random decorative charts, meaningless statistics or fake business data in real user reports.

## 6. APPLICATION MODULES

Build the following modules.

### MODULE A: Authentication

Implement:

- User registration.
- Login.
- Logout.
- Forgot password.
- Password reset.
- Protected routes.
- User profile.
- Organization or workspace support.
- Session management.
- Role-based access control.

Roles:

- Owner.
- Admin.
- Analyst.
- Viewer.

Each user must only access authorized workspaces, files and reports.

### MODULE B: Main workspace

Create an application shell with:

- Sidebar navigation.
- Top navigation bar.
- Workspace selector.
- User profile.
- Notification area.
- Main content section.

Sidebar navigation:

1. Overview.
2. Upload Data.
3. My Datasets.
4. Create Analysis.
5. AI Insights.
6. Reports.
7. Analysis History.
8. Settings.

Create a clean overview page with:

- Recent datasets.
- Recent analyses.
- Total uploaded files.
- Generated reports.
- Processing status.
- Quick upload action.
- Quick analysis action.

Only show genuine metrics based on actual database records.

### MODULE C: File upload and data ingestion

Support initially:

- .xlsx
- .xls
- .csv

Design the architecture to add PDF ingestion later.

Create a drag-and-drop upload interface.

Features:

- Upload one or multiple files.
- File size validation.
- File type validation.
- Upload progress.
- Upload cancellation.
- Duplicate file detection.
- File preview.
- Sheet selection for Excel files.
- CSV delimiter detection.
- Encoding detection.
- Upload error handling.
- File metadata storage.

After upload, automatically inspect the data.

Detect:

- Column names.
- Column types.
- Date fields.
- Numeric fields.
- Currency fields where identifiable.
- Category fields.
- Customer identifiers.
- Product identifiers.
- Missing values.
- Duplicate records.
- Invalid records.
- Outliers.
- Potentially sensitive columns.

Create a data profiling screen.

Display:

- Number of rows.
- Number of columns.
- Data types.
- Missing-value percentage.
- Duplicate count.
- Sample records.
- Data quality warnings.

Never silently delete or modify original data.

Keep the original uploaded file unchanged and perform cleaning on a separate processed dataset.

### MODULE D: Intelligent column mapping

Different companies use different column names.

For example:

- Planned Sales.
- Target Revenue.
- Budgeted Amount.
- Expected Revenue.

These may represent similar business concepts.

Build a column-mapping engine that uses:

1. Column name matching.
2. Data type detection.
3. Sample value inspection.
4. Configurable business synonyms.
5. AI-assisted mapping when necessary.

Map columns into standard business concepts:

- Transaction ID.
- Invoice Number.
- Invoice Date.
- Customer.
- Customer ID.
- Product.
- Product Category.
- Quantity.
- Unit Price.
- Planned Revenue.
- Actual Revenue.
- Cost.
- Profit.
- Region.
- Salesperson.
- Payment Status.

Allow users to manually correct mappings.

Show confidence levels for inferred mappings.

Never assume two columns are equivalent without sufficient evidence.

If required information is missing, ask the user to map the column or upload additional data.

### MODULE E: Requirement selection

This is one of the most important features.

Do not automatically generate every possible chart.

Let users select exactly what they want to understand.

Create an intelligent requirement selection screen.

Categories:

**Sales Analysis**
- Planned vs Actual Sales.
- Sales Achievement Percentage.
- Revenue Growth.
- Sales Loss.
- Sales Variance.
- Monthly Sales Trends.
- Daily Sales Trends.

**Customer Analysis**
- Customer-wise Performance.
- Top 10 Customers.
- Lowest Performing Customers.
- Customer Contribution.
- Customer Retention where sufficient data exists.
- Customer-wise Sales Loss.

**Product Analysis**
- Product-wise Sales.
- Top Products.
- Underperforming Products.
- Product Revenue Contribution.
- Quantity Analysis.

**Invoice Analysis**
- Total Invoice Value.
- Paid vs Unpaid Invoices.
- Pending Payments.
- Invoice Trends.
- Average Invoice Value.

**Financial Analysis**
- Total Revenue.
- Total Cost.
- Gross Profit.
- Profit Margin.
- Revenue Contribution.
- Cost Analysis.

Only calculate financial metrics when the required source fields and business definitions are available.

**Performance Analysis**
- Region-wise Performance.
- Salesperson Performance.
- Target Achievement.
- Performance Ranking.

**AI Analysis**
- Identify unusual patterns.
- Find possible business risks.
- Explain major changes.
- Identify opportunities.
- Generate recommendations.
- Executive summary.

Add:

- Search requirements.
- Select all within category.
- Clear selection.
- Recommended insights.
- Custom analysis request.

Allow users to select multiple requirements.

Remember their selection for future analyses.

### MODULE F: Analytics calculation engine

Build a deterministic Python analytics engine.

The calculation engine must be separate from the AI engine.

Implement reusable functions for:

- Sum.
- Average.
- Median.
- Minimum.
- Maximum.
- Count.
- Distinct count.
- Percentage.
- Growth rate.
- Variance.
- Ranking.
- Grouping.
- Time-series aggregation.
- Trend detection.
- Contribution analysis.
- Outlier detection.

Business formulas:

Sales variance:

Actual Sales - Planned Sales

Sales shortfall:

max(Planned Sales - Actual Sales, 0)

Achievement percentage:

(Actual Sales / Planned Sales) × 100

Sales shortfall percentage:

((Planned Sales - Actual Sales) / Planned Sales) × 100

Revenue growth:

((Current Revenue - Previous Revenue) / Previous Revenue) × 100

Gross profit:

Revenue - Cost

Gross profit margin:

(Gross Profit / Revenue) × 100

Handle zero denominators, missing values, negative values, refunds, cancelled invoices and invalid records appropriately.

Document metric definitions.

Never invent missing values or silently change the meaning of a metric.

Support configurable business rules, such as whether cancelled invoices or refunds should be included.

Store calculations with their filters, dimensions, source dataset and formula definitions so results are reproducible.

### MODULE G: AI insight engine

Integrate the OpenAI API.

The AI should receive structured analytical results, not unrestricted access to arbitrary raw customer data.

Its responsibilities:

- Understand the selected requirements.
- Interpret calculation results.
- Explain what happened.
- Identify significant changes.
- Identify potential risks.
- Identify opportunities.
- Suggest actionable next steps.
- Generate an executive summary.
- Answer follow-up questions about the analysed dataset.

Example:

Input:
Planned revenue: ₹12,50,000
Actual revenue: ₹9,80,000
Shortfall: ₹2,70,000
Achievement: 78.4%

Expected AI explanation:

"The business achieved 78.4% of its planned revenue, resulting in a shortfall of ₹2.7 lakh. Investigate the customers and products contributing most to this gap."

AI rules:

- Do not fabricate facts.
- Do not invent reasons for performance changes.
- Distinguish observed facts from possible explanations.
- Reference the relevant metrics.
- Mention when data is insufficient.
- Include confidence or evidence indicators where appropriate.
- Use clear, professional and simple business language.
- Avoid unnecessary technical terminology.
- Return validated structured JSON.
- Never expose internal prompts or API keys.

Generate recommendations only when supported by actual data.

### MODULE H: Dynamic visualisation engine

This is the key differentiating feature.

Do not display the same dashboard for every dataset.

Build a dynamic component-selection engine.

Select suitable components based on the selected requirement and the actual available data.

Examples:

- Planned vs Actual: comparison bar chart.
- Monthly Revenue: line chart.
- Customer Performance: horizontal bar chart.
- Revenue Contribution: donut chart.
- Sales Variance: waterfall chart where supported.
- Region Performance: heatmap or ranked bar chart.
- Financial Overview: KPI cards.
- Data Quality: quality summary cards.
- Customer Ranking: ranked list.

Create reusable React components:

1. InsightCard.
2. KPICard.
3. ComparisonChart.
4. LineChart.
5. BarChart.
6. HorizontalBarChart.
7. DonutChart.
8. WaterfallChart.
9. Heatmap.
10. RankingList.
11. TrendCard.
12. RecommendationCard.
13. DataQualityCard.
14. ExecutiveSummaryCard.
15. EvidenceDetails.

Create a component registry.

The backend should return a validated visualisation specification containing:

- Component type.
- Title.
- Description.
- Dataset reference.
- Dimensions.
- Metrics.
- Aggregation.
- Filters.
- Sorting.
- Formatting.
- Display configuration.

The frontend should render the correct component from the registry.

Never execute arbitrary AI-generated JavaScript or HTML.

Validate every component specification against an approved schema.

Do not render charts when the underlying data is insufficient.

Every chart should have:

- A meaningful title.
- Proper axis labels.
- Appropriate units.
- Tooltips.
- Legends when needed.
- Responsive layout.
- Accessible descriptions.
- An explanation of the business finding.

### MODULE I: Intelligent analysis workspace

Create a dedicated analysis workspace.

Workflow:

Step 1: Select dataset.

Step 2: Select sheet or table.

Step 3: Confirm column mapping.

Step 4: Select business requirements.

Step 5: Select date range or filters.

Step 6: Generate analysis.

Step 7: Display insights and visualisations.

Step 8: Allow follow-up questions.

Provide:

- Analysis progress.
- Loading states.
- Processing errors.
- Retry option.
- Cancel analysis.
- Save analysis.
- Rename analysis.
- Duplicate analysis.
- Delete analysis.

The analysis workspace should not feel like a traditional dashboard.

It should feel like an AI-generated business intelligence report that users can explore.

### MODULE J: AI business assistant

Create an AI chat panel connected to the current dataset and analysis.

Users should be able to ask questions such as:

- Why did sales decrease?
- Which customers contributed most to the shortfall?
- Which product performed best?
- Compare this month with last month.
- Show the top five customers.
- What should management focus on?
- Explain this chart in simple language.

The assistant must use the existing analytics engine for calculations.

For unsupported questions, explain what additional data is needed.

Maintain conversation context within the current analysis.

Ensure users cannot query data belonging to other organizations.

### MODULE K: Reports and exports

Allow users to:

- Save generated reports.
- Download reports as PDF.
- Export summary data as Excel.
- Export selected data as CSV.
- Print reports.
- Share reports with authorized users.

Reports should include:

- Company/workspace name.
- Report title.
- Analysis period.
- Selected requirements.
- Executive summary.
- KPI metrics.
- Visualisations.
- Detailed insights.
- Recommendations.
- Data source information.
- Metric definitions.
- Generation timestamp.

Make reports professional and suitable for management presentations.

### MODULE L: History and saved analyses

Create a history module.

Store:

- Uploaded dataset.
- File metadata.
- Analysis configuration.
- Selected requirements.
- Filters.
- Calculation results.
- AI explanations.
- Report information.
- Creation date.

Allow users to reopen previous analyses.

Clearly identify whether an analysis uses an older dataset version.

### MODULE M: Settings and administration

Include:

- User profile.
- Organization settings.
- Team management.
- Role permissions.
- API configuration.
- Usage limits.
- File storage information.
- Data retention settings.
- Delete account.
- Delete dataset.
- Audit logs.

## 7. DATABASE DESIGN

Create a properly normalized PostgreSQL database.

Suggested entities:

- users
- organizations
- organization_members
- workspaces
- datasets
- dataset_files
- dataset_sheets
- dataset_columns
- column_mappings
- data_quality_reports
- analysis_sessions
- analysis_requirements
- analysis_filters
- metric_results
- insight_results
- visualization_specs
- recommendations
- chat_sessions
- chat_messages
- generated_reports
- audit_logs

Use:

- UUID primary keys.
- Foreign key relationships.
- Created and updated timestamps.
- Proper indexes.
- Database migrations.
- Organization-level data isolation.

Use JSONB only where flexible structured metadata is appropriate.

Do not store large datasets directly in ordinary database columns.

## 8. API ARCHITECTURE

Build REST APIs using FastAPI.

Suggested endpoints:

Authentication:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me

Datasets:
- POST /api/datasets/upload
- GET /api/datasets
- GET /api/datasets/{id}
- GET /api/datasets/{id}/preview
- GET /api/datasets/{id}/profile
- POST /api/datasets/{id}/mapping
- DELETE /api/datasets/{id}

Analysis:
- POST /api/analysis
- GET /api/analysis
- GET /api/analysis/{id}
- POST /api/analysis/{id}/run
- POST /api/analysis/{id}/cancel
- DELETE /api/analysis/{id}

Insights:
- GET /api/analysis/{id}/insights
- GET /api/analysis/{id}/visualizations
- GET /api/analysis/{id}/recommendations

AI:
- POST /api/analysis/{id}/chat

Reports:
- POST /api/reports/generate
- GET /api/reports
- GET /api/reports/{id}
- GET /api/reports/{id}/download

History:
- GET /api/history
- DELETE /api/history/{id}

Implement proper request validation, error handling, authorization and API documentation.

For long-running processing, use background jobs and job-status tracking rather than blocking HTTP requests.

## 9. PERFORMANCE REQUIREMENTS

Optimize for the one-minute analysis goal.

Implement:

- Efficient CSV and Excel parsing.
- Lazy loading.
- Column projection.
- Efficient group-by operations.
- Caching where safe.
- Background processing for large datasets.
- Asynchronous API operations.
- Pagination.
- Progressive report rendering.
- Avoid unnecessary AI calls.
- Parallelize independent analysis tasks where appropriate.

Provide processing status:

- Uploading.
- Validating.
- Profiling.
- Mapping.
- Calculating.
- Generating insights.
- Rendering.
- Completed.
- Failed.

Measure actual execution time for each stage.

Do not sacrifice calculation accuracy for speed.

## 10. SECURITY AND PRIVACY

Implement:

- Secure authentication.
- Password hashing.
- File upload restrictions.
- File content validation.
- File size limits.
- Malware scanning integration where practical.
- Rate limiting.
- API input validation.
- SQL injection protection.
- XSS protection.
- CSRF protection where applicable.
- Organization-level authorization.
- Secure secret management.
- Signed download URLs.
- Audit logging.
- Data retention controls.

Never expose private business data to unauthorized users.

Never send unnecessary raw invoice records or personal information to an external AI API.

Use only the minimum data necessary for AI interpretation.

## 11. ERROR HANDLING

Create clear user-facing errors for:

- Unsupported files.
- Corrupted Excel files.
- Missing required columns.
- Invalid date formats.
- Duplicate records.
- Insufficient data.
- API failures.
- AI service unavailability.
- Processing timeout.
- Database errors.
- Export failures.

Provide retry actions where appropriate.

Never show a successful report when analysis has failed.

## 12. TESTING

Write tests for:

Backend:
- File upload.
- Excel and CSV parsing.
- Column mapping.
- Data cleaning.
- Business formulas.
- Edge cases.
- AI response validation.
- API authentication.
- Organization isolation.
- Report generation.

Frontend:
- Upload workflow.
- Requirement selection.
- Column mapping.
- Analysis progress.
- Dynamic component rendering.
- Error states.
- Responsive design.

Include realistic sample test datasets.

Test:

- Empty files.
- Missing values.
- Duplicate rows.
- Zero revenue.
- Negative revenue.
- Cancelled invoices.
- Different date formats.
- Large files.
- Incorrect column mappings.

## 13. PROJECT STRUCTURE

Use a clean monorepo structure similar to:

insightflow-ai/
    frontend/
        app/
        components/
        features/
        hooks/
        lib/
        types/
        public/
    backend/
        app/
            api/
            core/
            models/
            schemas/
            services/
            analytics/
            ai/
            visualizations/
            workers/
            reports/
        tests/
    infrastructure/
        docker/
    sample-data/
    docs/
    docker-compose.yml
    .env.example
    README.md

Keep responsibilities separated.

Do not put the entire application in one giant file.

## 14. DEVELOPMENT PHASES

Build the application in the following order.

PHASE 1: Foundation
- Initialize project.
- Set up Next.js.
- Set up FastAPI.
- Configure PostgreSQL.
- Configure Docker.
- Establish API communication.
- Create design system.
- Create application shell.

PHASE 2: Authentication and workspace
- Registration.
- Login.
- Protected routes.
- Workspace management.
- User profile.

PHASE 3: Data upload and profiling
- Excel upload.
- CSV upload.
- File validation.
- Sheet selection.
- Data preview.
- Data profiling.

PHASE 4: Intelligent mapping
- Automatic column detection.
- Business synonym mapping.
- Manual mapping.
- Mapping validation.

PHASE 5: Requirement selection
- Business categories.
- Requirement selection.
- Custom questions.
- Saved preferences.

PHASE 6: Analytics engine
- Metric calculations.
- Sales comparisons.
- Customer analysis.
- Product analysis.
- Invoice analysis.
- Financial analysis.
- Data quality checks.

PHASE 7: AI engine
- OpenAI integration.
- Structured insight generation.
- Explanation generation.
- Recommendations.
- AI assistant.

PHASE 8: Dynamic visualisation
- Component registry.
- Dynamic component specifications.
- Interactive charts.
- Responsive insight layouts.

PHASE 9: Reporting
- PDF generation.
- Excel export.
- CSV export.
- Saved reports.

PHASE 10: Production readiness
- Testing.
- Performance optimization.
- Security.
- Deployment.
- Documentation.

## 15. IMPORTANT DEVELOPMENT INSTRUCTIONS

Follow these rules throughout development:

1. Build actual working features, not decorative mockups.
2. Never create fake analytics for uploaded business files.
3. Never hardcode demo numbers into real user reports.
4. Use sample data only in a clearly marked demo workspace.
5. Keep frontend and backend fully connected.
6. Implement proper database persistence.
7. Use reusable components.
8. Maintain consistent naming conventions.
9. Write clean, documented code.
10. Handle every important loading, success and failure state.
11. Validate all user inputs.
12. Never expose API keys in frontend code.
13. Never trust AI-generated calculations.
14. Use deterministic Python calculations for metrics.
15. Generate charts based on selected requirements and available data.
16. Ask the user for clarification when business data is ambiguous.
17. Make the application responsive on desktop, tablet and mobile.
18. Ensure every navigation item and action works.
19. Do not leave unfinished placeholder buttons.
20. Do not stop after creating the homepage.

## 16. FINAL ACCEPTANCE CRITERIA

The project is not considered complete until the following workflow works end-to-end:

1. A new user can register and log in.
2. The user can create a workspace.
3. The user can upload an actual Excel or CSV file.
4. The system reads the file correctly.
5. The system profiles the dataset.
6. The system identifies business columns.
7. The user can correct column mappings.
8. The user can select specific business requirements.
9. The Python engine calculates the correct metrics.
10. The AI explains the calculated results.
11. The visualisation engine generates relevant components.
12. The user can interact with the generated charts.
13. The user can ask questions about the analysis.
14. The user can save the analysis.
15. The user can export a PDF or Excel report.
16. The user can reopen historical analyses.
17. All user data is protected by authorization.
18. The application works without relying on fake data.

## 17. HOW YOU MUST START

Before coding:

1. Review the complete product requirements.
2. Create the technical architecture.
3. Identify dependencies and integration points.
4. Create the project folder structure.
5. Prepare the database schema.
6. Prepare an implementation checklist.
7. Identify security and performance considerations.

Then immediately start implementing Phase 1.

Do not spend the entire session explaining the architecture without writing code.

After every phase:

- Run the application.
- Run tests.
- Fix errors.
- Verify frontend-backend integration.
- Update the README.
- Report completed features.
- List remaining tasks.

If a requirement is too large for one development session, implement it incrementally and preserve working code.

Never claim that a feature is complete unless it has been implemented and tested.

## FINAL PRODUCT GOAL

Deliver a complete SaaS application called **InsightFlow AI** that transforms business Excel and CSV files into accurate, understandable, interactive and actionable business intelligence.

The platform must make business analysis faster, simpler and more intelligent.

The most important differentiator:

**Users should not have to build dashboards. They should simply upload their data, select what they want to understand, and let InsightFlow AI generate the right analysis, visualisations and business explanations automatically.**

Build this as a real software product, not a school-level demonstration.    
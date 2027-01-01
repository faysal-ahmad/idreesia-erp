# HR - Employees: User Manual

This manual explains how to use **HR - Employees**, found under **381-A Operations** in the top menu. HR - Employees keeps the records of the organisation's paid employees: their jobs and employment history, attendance and leave, salaries, loans and bonuses, and the quality records (competences, training, documents, appraisals, corrective actions and audits). Every change keeps a record of who did what.

## Contents

1. [Before you start](#1-before-you-start)
2. [Finding your way around](#2-finding-your-way-around)
3. [Setting up](#3-setting-up)
4. [Employees](#4-employees)
5. [Hiring, confirming, changing job and ending employment](#5-hiring-confirming-changing-job-and-ending-employment)
6. [Job roster and attendance](#6-job-roster-and-attendance)
7. [Leave](#7-leave)
8. [Salary sheets](#8-salary-sheets)
9. [Loans and salary advances](#9-loans-and-salary-advances)
10. [Bonuses](#10-bonuses)
11. [Quality: competences and the skills matrix](#11-quality-competences-and-the-skills-matrix)
12. [Quality: training](#12-quality-training)
13. [Quality: documents](#13-quality-documents)
14. [Quality: induction checklists](#14-quality-induction-checklists)
15. [Quality: appraisals](#15-quality-appraisals)
16. [Quality: corrective actions](#16-quality-corrective-actions)
17. [Quality: disciplinary records](#17-quality-disciplinary-records)
18. [Quality: audits](#18-quality-audits)
19. [Quality: dashboard](#19-quality-dashboard)
20. [Files](#20-files)
21. [Audit logs](#21-audit-logs)
22. [Who can do what](#22-who-can-do-what)
23. [Common questions](#23-common-questions)

## 1. Before you start

You see **HR - Employees** in the 381-A Operations menu only if you have at least one HR - Employees permission. Inside the module, the menu lists every page, but you can open only the pages your permissions allow, and you see only the buttons you are allowed to use. If something is missing, ask whoever manages HR permissions (see [Who can do what](#22-who-can-do-what)).

HR - Employees is for **paid employees in Multan**. Karkuns (volunteers) are managed in the separate **HR - Karkuns** module. Every employee is also a karkun, so an employee's personal details are shared between the two modules.

**In the mobile app:**
- **My Employment Info** is for employees themselves. It shows only to current employees.
  - They see their employment details, their attendance and their leave, and can apply for leave.
  - They see their pay and loans, read and acknowledge their documents, and see their competences, training and reviewed appraisals.
- **HR - Employees** is for HR staff and approvers. They approve leave, loans, write-offs, bonus runs and document revisions there, and look up employees (read-only). Their Home tab lists what is waiting for them.
- Everything else is done on the web.

## 2. Finding your way around

The menu on the left has these groups:

| Group | Pages |
|---|---|
| **Employees** | The employee list |
| **Time & Attendance** | Job Roster, Attendance Report, Leaves |
| **Payroll** | Loans, Write-offs, Bonuses, Salary Sheets |
| **Quality** | Dashboard, Skills Matrix, Expiring Competences, Training, Documents, Appraisals, Corrective Actions, Audits |
| **Setup** | Jobs, Leave Types, Bonus Types, Benefit Types, Competencies, Training Courses, Induction Templates, Appraisal Templates, Audit Checklists |
| **Administration** | Audit Logs, Permissions |

How the pages work:
- **Lists** have a **Filter** button. Choose what you want and click **Search**. Active filters appear as tags above the table: click the **x** on a tag to remove it, or click **Clear all**. The circular arrow button reloads the data.
- **Opening a record:** click a row's name to open it.
- **Record pages** show the buttons for what you can do now. The buttons change as the record moves along. For example, a leave request shows Approve only while it is waiting.
- **Status tags** show where a record stands, for example Submitted, Approved, Closed.
- The microphone icon (**Transcribe**), at the top right of every page, turns speech into text for any box. Open the **Urdu** or **English** tab, click **Start Dictating** and speak once it says **Listening**. The first time in each language it shows how much is downloaded; **Cancel** stops that. Click **Stop**, correct and format the text, and click **Copy Text**. Then close the panel and paste the text where you need it. **Translate to English** and **Translate to Urdu** put a translation in the other tab, which you should check. They need the *Use AI Assistant* permission, and send the text to an outside AI service; dictating doesn't. Nothing is saved: the text stays in the panel until you click **Clear**, leave the module or reload the page.
- **If someone else changed a record while you were working on it,** your change is refused with a message. Reload the page and try again.

## 3. Setting up

You need *View Setup Data* or *Manage Setup Data* to see the Setup lists, and *Manage Setup Data* to add, change or remove anything in them, including Employment Settings and Quality Settings. Set them up before you start, in roughly this order.

**Jobs** (Setup > Jobs). Each employee has one job.
- Click **New Job** and enter the name, the Urdu name, the start and end time, and a description.
- **The start time matters:** it decides whether a kiosk check-in counts as present or late. Leave it empty if the job has no fixed start time.
- Click a job's name to edit it. Click the arrow at the start of a row to see who currently has the job.
- The **Requirements** column sets the competences the job needs and its responsibilities (see [section 11](#11-quality-competences-and-the-skills-matrix)).
- A job that anyone has ever had can't be deleted.
- The gear button (**Employment Settings**) sets the **default probation length** in months (3 unless you change it).

**Leave Types** (Setup > Leave Types): the name, the days allowed per year, whether it is paid, and whether unused days carry forward to next year (with an optional limit).
- Casual, Sick, Annual and Unpaid are already there with **0 days**. Set the real number of days before you record leave.
- A leave type that has been used can only be made inactive, not deleted.

**Benefit Types** (Setup > Benefit Types): regular extras paid with the monthly pay, such as Rashan Madad.
- **With salary** adds the benefit to the net payment on the salary sheet.
- **Paid separately** gives it its own receipt.

**Bonus Types** (Setup > Bonus Types): the kinds of bonus, with how they are usually worked out: a multiple of salary, or a fixed amount. Eid ul Fitr and Eid ul Adha (1 × salary) are already there.

**Quality setup** (Competencies, Training Courses, Induction Templates, Appraisal Templates, Audit Checklists) is described in the Quality sections. **Quality Settings** (the button on Setup > Competencies) sets:
- how many days before expiry a competence shows as "expiring" (30);
- how long after training the effectiveness check falls due (90 days).

## 4. Employees

**Employees** lists current employees. Exited employees are not listed.

**Columns:**
- Name;
- CNIC;
- contact numbers;
- Job;
- Status (Probation with its end date, or Confirmed);
- Reports To;
- action icons: Print, Audit Log and End Employment.

**Filter** by name, CNIC, phone number, blood group, job or status. The status filter includes:
- **Probation ending in 30 days**, which also shows overdue probations;
- **Probation ending in 30 days, no appraisal**.

**Several employees at once:** tick them, then use the gear menu to **Print Selected** or **Download Selected**.

**Add Employee** opens a panel listing Multan karkuns who are not employees. Search for the person and click **Add**. Then fill in the hire details (see [section 5](#5-hiring-confirming-changing-job-and-ending-employment)). A person who worked here before is offered **Rejoin** instead.

**The employee page** has these tabs:

| Tab | What it shows |
|---|---|
| **General Info** | Personal and contact details, ehad and education, and the photo |
| **Employment Info** | Status, job and dates, with the action buttons (Confirm, Change Job, End Employment, Hire or Rejoin); Salary & Benefits with **Change Salary & Benefits**; Schedule & Reporting; Dates & Bank Details |
| **History** | Every employment event, newest first: joined, confirmed, job changes, pay changes, exits and rejoins |
| **Leaves** | Leave balances for a year, requests and adjustments |
| **Loans & Bonuses** | The person's loans and advances (with what they still owe), and their bonuses |
| **Quality** | Competences, training, documents, induction, appraisals and, if you are allowed, disciplinary records |
| **Salary Sheets** | Every salary row for the person |
| **File Attachments** | General attachments for the person |

The **Leaves** tab shows only to people with a Time & Attendance or leave permission, the **Loans & Bonuses** and **Salary Sheets** tabs only to people with a payroll permission, and the **Quality** tab only to people with a quality permission.

**Schedule & Reporting:**
- **Working Days:** the days the person works. Leave counts only these days, and the roster expects the person only on these days.
- **Reports To:** the karkun HR should check with, for example about leave. It is for information only and gives that person no access.

**Dates & Bank Details** is for correcting mistakes, such as a wrong start date. These corrections are not added to the History tab. To record a real change, such as a new job, a confirmation or an exit, use the buttons at the top of the tab.

## 5. Hiring, confirming, changing job and ending employment

Every one of these actions is added to the **History** tab, so the full record is kept, including earlier periods of employment.

| Action | Where | What you enter | Notes |
|---|---|---|---|
| **Hire** | Employees > Add Employee | Start date, job, On Probation (on by default), probation end date, salary, each benefit, remarks | The probation end date is filled in from the default length; you can change it. Turning probation off confirms the person straight away. |
| **Rejoin** | Add Employee picker, or Rejoin on the employee page | As for hire | The page shows when they last left. The rejoin date can't be before that. |
| **Confirm** | Employee page > Employment Info > **Confirm** | Confirmation date, remarks | You are warned if the induction isn't finished or there is no probation appraisal. You can still confirm. |
| **Change Job** | Employment Info > **Change Job** | New job, date, remarks | The person moves to the new job's roster from tomorrow. Loans and bonuses are not affected. |
| **Change Salary & Benefits** | Employment Info | The month it starts from, new salary and benefits | Salary sheet rows from that month on are updated. |
| **End Employment** | Employment Info, or the list's end icon | Last day, reason (resigned, terminated, retired, deceased, other), remarks | You are warned if the person still owes a loan. The employee card stops working. |

A **new induction checklist** starts by itself when someone is hired or rejoins, if an induction template applies to their job (see [section 14](#14-quality-induction-checklists)).

## 6. Job roster and attendance

**Attendance is recorded by the attendance kiosk.** Employees check in and out at the kiosk. Early each morning the ERP marks the previous day:
- **Present:** checked in no more than 15 minutes after the job's start time, or the job has no start time;
- **Late:** checked in more than 15 minutes after the start time;
- **Absent:** did not check in, unless they were on full-day leave.

HR can't mark or change attendance by hand.

**Job Roster** (Time & Attendance) shows who is expected each day for one job:
- Choose the job and a start date, and switch between **3 Days** (with photos) and **Week**.
- People on leave are marked **Leave**, or **½ Leave** for half a day.
- Today and earlier days also show each person's attendance.
- The roster follows each employee's working days and approved full-day leave. It can't be edited by hand.

**Attendance Report** gives a monthly summary for each employee:
- **Columns:** days on the roster, present, late, absent, not marked, leave and the attendance percentage.
- **Choosing what to see:** pick a job (or all jobs) and a month, using the arrows to move between months.
- **Actions > Print** prints an employees list or the monthly attendance sheet.

## 7. Leave

HR enters leave for employees, and employees can also apply themselves in the mobile app (**My Employment Info > My leave**). Either way the request is **Submitted** and is approved here. The employee's **Reports To** person is shown so HR knows whom to check with, but checking isn't required.

In the app, an employee must give a reason. They can **withdraw** their own request while it is still submitted, which cancels it. Once a request is decided, only HR can cancel it.

**Entering a request**
1. Go to **Leaves** and click **New Leave Request**.
2. Choose the employee, the leave type and the dates, or tick **Half Day** for a single day. The number of working days is shown as you choose: only the employee's working days count. There are no public holidays.
3. Enter a reason and save. The request is **Submitted**.

A request can't overlap another submitted or approved request for the same person, and can't cross from one year into the next. Make two requests instead.

**Going over the balance** is allowed for every leave type. For paid types a warning shows on the request, and again when approving.

**On the request page**

| Button | What it does |
|---|---|
| Record Check / Update Check | Records whom HR checked with, when, and any remarks. Optional. |
| Approve | Approves the request. Any absence already marked on those days is cleared. |
| Reject | Rejects it, with an optional reason. |
| Cancel Leave | Cancels a submitted or approved request. Cancelled past days are marked again from the kiosk. |

The **Leaves** list opens on submitted requests, so approvers see what is waiting.

**Balances** (employee page > Leaves tab). Choose a year. For each leave type you see:
- **Entitled:** the year's days. In the year someone joins, this is reduced in proportion.
- **Carried:** unused days from last year, if the type allows it.
- **Adjusted:** any adjustments.
- **Used:** approved days.
- **Pending:** submitted days.
- **Remaining.**

**Add Adjustment** adds or removes days for a year, for example to correct a balance. A reason is required.

## 8. Salary sheets

**Salary Sheets** (Payroll) shows one row per employee per month. You need *View Payroll* to see it and *Manage Payroll* to create or edit rows.

**Creating the month's rows.** Rows are created automatically at 2 am on the 1st of each month for everyone employed that month who has a job. People who join later, or anyone missed, can be added with **Actions > Create Missing Salaries**. This only adds missing rows and never changes existing ones.

**What a row contains:**
- **Salary** and **benefits:** from the employee's pay for that month.
- **Loan deduction:** the monthly installment of each active loan, never more than what is owed. The Opening, New and Closing columns show the person's total loan balance.
- **Bonuses** paid with salary that month.
- **Arrears** and **Other Deduction:** entered by HR.
- **Net Payment** = salary + arrears + benefits paid with salary + bonuses − loan deductions − other deduction.

Values that changed since last month are shown in orange. Hover over them to see last month's value.

**Editing a row** (the pencil icon, for this month and last month):
- **Changing the salary or a benefit here changes the employee's pay from this month on**, and it is recorded in their history. It is not a one-off change.
- **Loan deductions** can be changed for each loan, for example 0 to skip a month or more to pay extra. You can't deduct more than is owed.
- **Bonuses** are shown but can't be changed here. They change only through the bonus run.

**Loans paid out or rescheduled after a month's rows were created** don't change that month's deduction by themselves. Edit the row if needed.

**Other actions** (Actions menu):
- **Download as CSV:** the sheet as a spreadsheet file.
- **Print Salary Receipts:** for the ticked rows, four per page.
- **Print Benefit Receipts:** for benefits paid separately, such as Rashan Madad.
- **Delete Selected / Delete All:** only for the current month, and only a super admin can do it. Deleting a row gives back its loan deductions, and bonuses on it become unpaid again.

## 9. Loans and salary advances

A **loan** is repaid in monthly installments from the salary. A **salary advance** is repaid in full from one salary. Both belong to the person: changing their job doesn't affect them.

**Steps**

| Step | Button | Who | Notes |
|---|---|---|---|
| Request | **New Loan Request** (Loans page or the employee's Loans & Bonuses tab) | Loan staff | Choose Loan or Salary Advance; amount, monthly installment, first deduction month, reason. A warning shows if the person already owes money. |
| Approve or reject | **Approve** / **Reject** | Loan approvers | Rejecting asks for a reason. |
| Pay out | **Record Paid Out** | Loan staff | The date the money was given. Deductions start from the chosen month, or the month after payout. Nothing is deducted until this is recorded. |
| Repay | automatic from the salary sheet, or **Record Repayment** | Loan staff | When nothing is left owing, the loan becomes **Settled**. |
| Change deductions | **Reschedule** | Loan staff | A new monthly amount, or a later month to pause deductions. |
| Cancel | **Cancel Loan** | Loan staff | Before it is paid out. |

The loan page shows the **ledger**: every payout, deduction, repayment and write-off, with the running balance. Loans carried over from the old salary sheets are marked as migrated.

**Writing off a loan.** If a loan won't be recovered, for example because the person has left:
1. Click **Request Write-off** on the loan. The amount is filled in with what is owed; you can lower it. Enter a reason.
2. Someone with the write-off approval permission opens **Write-offs** (which lists requests waiting by default) and clicks **Approve** or **Reject**.
3. Writing off the whole balance marks the loan **Written Off**. A partial write-off leaves it active, and deductions continue on the rest.

If salary deductions have lowered the balance below the write-off amount, approval is blocked until the request is edited.

**When someone leaves** with a loan outstanding, the End Employment window warns you. Recover the amount from the final salary, record a repayment, or request a write-off.

## 10. Bonuses

Bonuses are given in **bonus runs**. For example, "Eid ul Fitr 2027" is one run with a line for every employee. A one-off bonus for one person is a run with one line.

**Creating a run**
1. Go to **Bonuses** and click **New Bonus Run**.
2. Choose the bonus type and the month. **Everyone employed in that month gets a line.** Each amount is worked out from the type: for example 1 × that month's salary, or a fixed amount.
3. Choose how it is paid:
   - **Paid separately:** printed on its own receipts.
   - **With salary:** added to each person's salary in the chosen month (the next month by default).
4. Save. The run is a **Draft**.

**Before approval** you can:
- remove people, change any amount, or add a person (**Add Person**);
- change the run (**Edit Run**);
- rebuild every line from current salaries (**Recalculate**, which overwrites your changes).

**Submit for Approval** sends the run to the approver. While it waits it is **Submitted** and can't be changed.
- **Withdraw** takes it back to draft, for example to fix an amount.
- The approver can **Return** it to draft, saying what needs changing. The reason shows at the top of the run until it is submitted again.

The approver's **Approve** locks the lines. Only a submitted run can be approved.
- **Separately paid runs:** print the receipts (**Receipts**), then click **Mark Paid**.
- **With-salary runs:** the bonuses are added to that month's salary rows, including rows created later. The run becomes **Paid** by itself once everyone's bonus is on a salary. A person with no salary that month, for example because they left, shows **Not on salary yet**. Use **Pay separately** for them.

**Cancel Run** works on draft, submitted and approved runs. You can't cancel one whose salary month is older than last month, or one where someone was already paid separately.

## 11. Quality: competences and the skills matrix

A **competency** is a skill, qualification, certification, training or behaviour that a job needs.

1. **Setup > Competencies:** add competencies. If one must be renewed, such as a certificate, set how many months it stays valid. A competency in use can only be made inactive.
2. **Setup > Jobs > Requirements:** for each job, list the competencies it needs, the level (**1 Basic, 2 Working, 3 Proficient, 4 Expert**) and whether each is mandatory. Also enter the job's responsibilities.
3. **Employee page > Quality tab:** record what each person has: the competency, level and date achieved. The expiry date is worked out for you. Attach evidence (a certificate scan) with the paperclip icon. **Renew** records a newer achievement and keeps the old one as history. **Verify** marks that HR has checked the evidence.

The Quality tab and the matrix compare each person with their job's requirements:

| Status | Meaning |
|---|---|
| Met | Held at the required level and still valid |
| Below Level | Held, but at a lower level |
| Missing | Not held |
| Expiring | Expires within the warning period (30 days unless changed) |
| Expired | No longer valid |

- **Quality > Skills Matrix:** everyone against their jobs' requirements, with coloured statuses. Filter by job, and download with **Excel**.
- **Quality > Expiring Competences:** what is expiring or expired, so renewals can be planned.

## 12. Quality: training

1. **Setup > Training Courses:** each course says which competencies (and levels) passing it gives.
2. **Quality > Training > New Session:** choose the course, dates, trainer (a person or an outside name) and venue, then add attendees. **From training needs** suggests the people who need a course, either because of a competence gap or because their appraisal recommended it.
3. After the session, click **Complete** and enter each attendee's attendance (present or absent), result (pass, fail or not assessed), and score or remarks.

**What completing does:** everyone who was present and passed gets the course's competencies on their record automatically, with expiry dates.

**Effectiveness check.** Some time after training (90 days unless changed), record whether it worked: open the session and click **Record** in the Effectiveness column, rate it from 1 (no effect) to 5 (very effective), and add remarks. **Quality > Training** has an **Effectiveness due** filter that lists sessions waiting for this.

A planned session can be cancelled with a reason.

## 13. Quality: documents

**Quality > Documents** is the register of HR's controlled documents: policies, SOPs, the code of conduct, job descriptions, forms and others. Files are kept securely within HR.

**Adding a document**
1. Click **New Document**. Enter the number, the title, the category, the owner and how often it must be reviewed (12 months unless changed). The document starts with an empty draft, **Rev 1**.
2. On the document's **Revisions** tab, click **Rev 1** to open the revision's page, which shows only the text. The text has two languages: **English**, which is required, and **Urdu**, which is optional. Use the switch above the editor to move between them. Write the text in the editor or draft it with AI. Click **Save** (it saves both languages). Then, back on the **Revisions** tab, click the **Submit for Approval** icon in the revision's row and enter the **Changes** (what changed in this revision). The text can't change after it is submitted.
   - When one language is right, click **Update Urdu from English** (or **Update English from Urdu**). The AI writes the other language to say the same thing, keeping the parts that already match, and shows it so you can check it. **Undo** takes it back until you save.
   - If the English text changes after the Urdu text, the page warns that the Urdu text may be out of date. You can still submit. Updating one language from the other with AI makes them match, so there is no warning then.
   - The AI sidebar beside the text works on the language you are looking at, and has two tabs. While the revision is a draft, **Draft with AI** is a chat with the AI. You can write to it in English or Urdu, and each language keeps its own chat. Say what the document should cover or what to change, and keep going until the text is right: each reply that changes the text puts it straight into the editor (**Undo** takes back the last change). You can also ask questions about the text. Nothing is saved until you click **Save**, and the chat is not kept after you leave the page.
   - **Review with AI** (on any revision with text) lists suggestions for improving the text: unclear steps, missing responsibilities or records, contradictions and placeholders still to fill in. On the Urdu text it also points out Urdu that reads badly. It changes nothing. Approvers can use it on a submitted revision before approving or returning it.
3. An approver opens the revision and clicks **Approve** (choosing the effective date) or **Return** (with a reason, so the author can fix and resubmit it).

The document page has three tabs: **Document** (its details and who it applies to), **Revisions** and **Acknowledgements**. **Back** on a revision's page returns to the **Revisions** tab.

To change an approved document, click **New Revision** on the **Revisions** tab and confirm. The new draft starts with the current revision's text, in both languages.

Only one revision can be open at a time. The **Withdraw** icon in an open revision's row abandons it. Approving a new revision replaces the previous one.

**Applies To:** choose the jobs and individual employees the document is for. It applies to everyone currently in those jobs.

**Acknowledgements** (a tab of its own):
- The list shows everyone the document applies to, and whether they have acknowledged the current revision.
- To record acknowledgements, tick the people who confirmed they have read it, click **Record Acknowledgement**, and choose the date.
- Employees can also acknowledge a document themselves in the mobile app (**My Employment Info > My documents**), after reading it there in English or Urdu. These are recorded as acknowledged by the employee, not by HR.
- **A new revision needs everyone to acknowledge again.**

**Reviews.** When a document is due for review and needs no change, click **Record Review**. This moves the next review date on. The list warns about documents due for review.

**Retiring a document:** **Mark Obsolete** retires it, and **Reactivate** brings it back.

Each employee's Quality tab lists the documents that apply to them and whether they have acknowledged each one.

## 14. Quality: induction checklists

1. **Setup > Induction Templates:** create a checklist of what a new employee must do: for example, read a policy, attend a course, or meet a supervisor. Items can be linked to a document or a course.
   - Link the template to jobs. A template with no jobs is the **default** for every other job.
   - Each job can have one active template.
2. When someone is hired or rejoins, their induction **starts automatically**, if a template applies.
3. **Employee page > Quality tab > Induction:** tick each item as it is done, or undo a tick. The induction completes when every item is done. For someone hired before templates existed, click **Start Induction**.

Items linked to a document or course are **not** ticked by themselves. Tick them once the acknowledgement or training is recorded.

The **Confirm** window warns if the induction is not finished, but you can still confirm.

## 15. Quality: appraisals

1. **Setup > Appraisal Templates:** set the type (probation, annual, other), what each rating from 1 to 5 means, and the criteria, with an optional weight for each. A "Probation review" template is provided, inactive, for you to edit and switch on.
2. **Quality > Appraisals > New Appraisal**, or **New Appraisal** on the employee's Quality tab: choose the employee, the template, the period and the reviewer.
3. Rate each criterion and add comments, strengths, areas to improve and **recommended training** courses. Save as you go.

**Steps**

| Button | Who | What it does |
|---|---|---|
| Submit | Appraisal staff | Every criterion must be rated. The overall rating (a weighted average) is worked out. |
| Return to Draft | Reviewers | Sends it back with a reason. |
| Review | Reviewers | Marks it reviewed. |
| Record Acknowledgement | Appraisal staff | Records that the employee has seen it, the date, and their comments. The employee can also acknowledge it themselves in the mobile app, with their own comments. |
| Close | Reviewers | Finishes it. |
| Cancel Appraisal | Appraisal staff | At any point before it is closed. |

Employees see their appraisals in the mobile app (**My Employment Info > My development**) once they are reviewed, not while they are drafts or submitted.

The **Appraisals** list opens on open appraisals. Courses recommended in a reviewed appraisal appear in the training needs (see [section 12](#12-quality-training)).

**Probation.** The **Confirm** window shows the employee's probation appraisal and its rating, or warns that there isn't one. It never stops you confirming. On the Employees list, use the **Probation ending in 30 days, no appraisal** filter to see who still needs one.

## 16. Quality: corrective actions

A **nonconformance report (NCR)** records a problem and makes sure it is fixed. Examples: an audit finding, a complaint, an incident or a grievance. NCRs are numbered like `NCR-2026-0001`.

**Raising one:** **Quality > Corrective Actions > New NCR**. Enter:
- the title and date;
- the source and severity (minor, major or critical);
- the employee or job it is about, if any;
- a description.

**Restricted** hides the NCR from everyone except people allowed to see restricted NCRs. Use it for grievances and other sensitive matters.

**Steps** (shown at the top of the NCR page):

| Step | Button | Needs |
|---|---|---|
| Open → Investigating | **Start Investigation** | |
| → Action planned | **Actions Planned** | A root cause and at least one action (what, who, by when) |
| → Implemented | **Implemented** | Every action marked done |
| → Verified | **Verify**: "Did the actions work?" | If **No**, remarks are required and the NCR goes back to Action planned for more actions |
| → Closed | **Close** | |

**Cancel NCR** works at any step before Closed. The list opens on NCRs that are not closed. Use the **Only with overdue actions** filter to chase late actions.

## 17. Quality: disciplinary records

Disciplinary records are on the employee page, in the **Disciplinary** section of the Quality tab. They are visible **only** to people with the *Manage Disciplinary Records* permission. Seeing other quality records does not give access to them.

- **Add Record:** the type (verbal warning, written warning, show cause notice, final warning, suspension, other), the date issued, the reason and, optionally, an NCR about the employee.
- **Close** records the outcome and the date. An open record can be edited or deleted. Attach letters with the paperclip icon.

## 18. Quality: audits

Internal HR audits check that the quality records are in order.

1. **Setup > Audit Checklists:** list what to check, with guidance for each item. An item can be an **automatic check** that the ERP can work out itself:
   - mandatory competences missing;
   - competences expired;
   - documents not acknowledged;
   - inductions open more than 30 days;
   - probation ending with no appraisal.
2. **Quality > Audits > New Audit:** choose the checklist, the date, the auditor and the jobs (or all jobs). Audits are numbered like `AUD-2026-0001`.
3. Click **Start**, then **Run Automatic Checks**. Automatic items are filled in for you. They are marked conforming when nobody is affected, and nonconforming otherwise, with the people affected listed.
4. For the other items, click **Record** and choose the result (conform, nonconform, observation or not applicable), with notes.
5. For a nonconformity or observation, click **Raise NCR** to start a corrective action linked to the audit.
6. Click **Complete** once every item has a result.

## 19. Quality: dashboard

**Quality > Dashboard** shows the key quality figures. Choose a job to see only that job.

- **Needs attention:** what to deal with now, each with a **View** link to the list that needs work. It covers:
  - competences expired or expiring;
  - documents due for review;
  - overdue NCR actions;
  - training effectiveness checks due;
  - inductions overdue;
  - probations ending without an appraisal.
- **Figure tiles:**
  - competence coverage;
  - training this year;
  - appraisals in the last 12 months;
  - document acknowledgements;
  - open NCRs;
  - exits, turnover and the probation pass rate.

  Click a tile to open the matching list.
- **Competence by job:** a table of coverage for each job.
- **Excel:** downloads the same figures.

## 20. Files

Competence records, training sessions, appraisals, NCRs, audits and disciplinary records can carry files. Open the **Files** section or click the paperclip icon.

- **Allowed files:** PDF, images, Word, Excel, text and CSV, up to **10 MB** each. Click a file to open or download it.
- **Locked files:** some files can no longer be changed once a record is finished. Examples: an approved document revision, a closed appraisal, a completed audit, a closed NCR.
- **Who can see files:** you need permission for the kind of record to see or add its files. Files on restricted NCRs and disciplinary records are only visible to people who can see those records.

## 21. Audit logs

**Administration > Audit Logs** lists every change made in HR - Employees, newest first: who made it, when and what. Click a record's name to open it. You need the *View Audit Logs* permission.

Changes to salary and benefits appear on the employee's **History** tab as pay changes.

## 22. Who can do what

HR - Employees has no fixed roles. What you can do depends only on the **permissions** you hold, given to you directly, through an HR - Employees user group, or through a committee. Every *Manage* permission includes its *View* permission: for example, *Manage Quality Records* also lets you see every quality page that *View Quality Records* does, including the Dashboard.

| Permission | Lets you |
|---|---|
| View Employees | See employees and their history |
| Manage Employees | Add and edit employees; hire, confirm, change job and pay, end employment |
| View Setup Data | See all Setup lists, Employment Settings and Quality Settings |
| Manage Setup Data | Everything in View Setup Data, plus add, edit and remove setup data and change Employment Settings and Quality Settings |
| View Time & Attendance Data | See the job roster, the attendance report, and leave requests and balances |
| Manage / Approve Leaves | Enter, check, cancel and adjust / approve and reject leave; either one also lets you see Time & Attendance data |
| View / Manage Payroll | See loans, write-offs, bonus runs and salary sheets / request, pay out, repay and reschedule loans, request write-offs, create, edit, submit, withdraw, pay and cancel bonus runs, and create and edit salary rows |
| Approve Loans | Approve and reject loans and advances |
| Approve Loan Write-offs | Approve and reject write-offs |
| Approve Bonuses | Approve or return submitted bonus runs |
| View Quality Records | See every quality page except restricted NCRs and disciplinary records |
| Manage Quality Records | Record, renew, verify and remove competences; plan, complete and cancel training sessions and record effectiveness; start and tick inductions; documents, revisions, who they apply to and acknowledgements; create, rate, submit, record acknowledgement and cancel appraisals; NCRs, their actions, and audits |
| Approve Documents | Approve or return document revisions |
| Review Appraisals | Return, review and close appraisals |
| View Restricted NCRs | See and mark restricted NCRs |
| Manage Disciplinary Records | See and record disciplinary records |
| View Audit Logs | The Audit Logs page |
| Manage Permissions | The Permissions page |

**Giving people access.** People with *Manage Permissions* see **Administration > Permissions**. It lists every HR - Employees permission with who holds it.
- **Give a permission:** click the icons at the end of a row to give it to a person (search the karkuns who have a user account and click **Add**), to an HR - Employees user group, or to a committee.
- **Take it away:** click the **x** on a tag.
- **User Groups tab:** create groups such as "Payroll" or "Leave approvers" and add people to them. Everyone in a group has the group's permissions. A group with members can't be deleted.

**Separating duties.** The ERP does **not** stop a person who holds an approve permission from approving something they entered themselves. If you want separation, give the manage and approve permissions to different people.

## 23. Common questions

**I can't see HR - Employees in the menu.** You have no HR - Employees permission. Ask whoever manages HR permissions.

**A page opens but shows an error or nothing.** Every page appears in the menu, but you need its permission to use it. For example, the Job Roster needs View Time & Attendance Data.

**I can't find an employee who left.** The list shows current employees only. To bring them back, use **Add Employee**: they are offered **Rejoin**.

**The person I want to add isn't in the Add Employee list.** Only karkuns of Multan are listed. Add or correct the person as a karkun first.

**Someone's attendance is wrong.** Attendance comes only from the kiosk and can't be edited. Check the job's start time and the person's working days. If they were on leave, record and approve the leave: absences on full-day leave are cleared.

**The leave balance is 0.** The leave type's days per year haven't been set. Set them under Setup > Leave Types.

**I changed a salary on the salary sheet and later months changed too.** That is how it works: a salary change on the sheet is a pay change from that month on. To pay something just once, use Arrears or Other Deduction.

**A new loan wasn't deducted this month.** The month's salary rows were created before the loan was paid out. Edit the person's row and enter the deduction.

**I can't delete salary rows.** Only a super admin can, and only for the current month.

**I can't cancel a bonus run.** Its salary month is older than last month, or someone in it was already paid separately.

**Why can't I see an NCR or a disciplinary record?** Restricted NCRs and disciplinary records need their own permissions.

**My save was refused because someone else changed the record.** Reload the page and make your change again.

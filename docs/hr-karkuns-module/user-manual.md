# HR - Karkuns: User Manual

The technical design is in [design.md](design.md).

This manual explains how to use **HR - Karkuns**, found under **381-A Operations** in the top menu. HR - Karkuns keeps the records of the karkuns (volunteers) of Multan: their personal details, the teams they serve in, the duty roster for each duty location, and their duty attendance from the attendance kiosk. It also holds the quality records that help HR make sure karkuns are ready for their duties: competences, training, documents, induction checklists, corrective actions and duty readiness audits. Every change keeps a record of who did what.

## Contents

1. [Before you start](#1-before-you-start)
2. [Finding your way around](#2-finding-your-way-around)
3. [Setting up](#3-setting-up)
4. [Karkuns](#4-karkuns)
5. [Teams](#5-teams)
6. [Duty roster](#6-duty-roster)
7. [Attendance](#7-attendance)
8. [Quality: competences and the skills matrix](#8-quality-competences-and-the-skills-matrix)
9. [Quality: training](#9-quality-training)
10. [Quality: documents](#10-quality-documents)
11. [Quality: induction checklists](#11-quality-induction-checklists)
12. [Quality: corrective actions](#12-quality-corrective-actions)
13. [Quality: duty readiness audits](#13-quality-duty-readiness-audits)
14. [Quality: dashboard](#14-quality-dashboard)
15. [Quality: service record](#15-quality-service-record)
16. [AI features](#16-ai-features)
17. [Files](#17-files)
18. [Audit logs](#18-audit-logs)
19. [Who can do what](#19-who-can-do-what)
20. [Common questions](#20-common-questions)

## 1. Before you start

You see **HR - Karkuns** in the 381-A Operations menu only if you have at least one HR - Karkuns permission. Inside the module, the menu lists every page, but you can use only the pages your permissions allow. If something is missing or refused, ask whoever manages HR - Karkuns permissions (see [Who can do what](#19-who-can-do-what)).

HR - Karkuns is for **karkuns of Multan**. The karkun list shows only karkuns whose city is Multan (or a mehfil in Multan), and a karkun's City/Mehfil can only be Multan or one of its mehfils. A karkun's personal details are shared with the other parts of the ERP that hold the same person, such as HR - Employees.

Paid employees are managed in the separate **HR - Employees** module. The two modules keep **completely separate** quality records and permissions (see [section 8](#8-quality-competences-and-the-skills-matrix)).

HR - Karkuns works on the web only. Karkuns check in and out on the separate attendance kiosk screen (see [section 7](#7-attendance)).

## 2. Finding your way around

The menu on the left has these pages and groups:

| Group | Pages |
|---|---|
| **Karkuns** | The karkun list |
| **AI Assistant** | Ask questions about karkun data in plain language |
| **Duty Roster** | Who is on duty, shift by shift and day by day, for one duty location |
| **Attendance Report** | Monthly duty attendance |
| **Quality** | Dashboard, Skills Matrix, Expiring Competences, Training, Documents, Corrective Actions, Audits, SOP Rules, SOP Findings |
| **Setup** | Duties & Shifts, Teams, Competencies, Training Courses, Induction Templates, Audit Checklists |
| **Administration** | Audit Logs, Permissions |

How the pages work:
- **Lists** have a **Filter** button. Choose what you want and click **Search**. Active filters appear as tags above the table: click the **x** on a tag to remove it, or click **Clear all**. The circular arrow button reloads the data.
- **Opening a record:** click a row's name to open it. On Setup lists, clicking a name opens a window to edit it.
- **Expanding a row:** on Duties & Shifts and Teams, click the arrow at the start of a row to see its shifts and locations, or its members.
- **Buttons follow your permissions.** Pages show only the buttons you are allowed to use, so someone who can only view sees a read-only list.
- **Record pages** show the buttons for what you can do now. The buttons change as the record moves along.
- **Status tags** show where a record stands, for example Planned, Completed, Closed.
- The microphone icon (**Transcribe**), at the top right of every page, turns speech into text for any box. Open the **Urdu** or **English** tab, click **Start Dictating** and speak once it says **Listening**. The first time in each language it shows how much is downloaded; **Cancel** stops that. Click **Stop**, correct and format the text, and click **Copy Text**. Then close the panel and paste the text where you need it. **Translate to English** and **Translate to Urdu** put a translation in the other tab, which you should check. They need the *Use AI Assistant* permission, and send the text to an outside AI service; dictating doesn't. Nothing is saved: the text stays in the panel until you click **Clear**, leave the module or reload the page.
- **If someone else changed a record while you were working on it,** your change is refused with a message. Reload the page and try again.

## 3. Setting up

You need *View Setup Data* or *Manage Setup Data* to see the Setup lists, and *Manage Setup Data* to make changes. With only *View Setup Data*, you see the lists but not the New, edit and delete buttons. Set them up in roughly this order: duties, then teams, then the quality lists.

**Duties & Shifts** (Setup > Duties & Shifts). A duty is a kind of service karkuns do, for example security or langar. Mehfil duties are not listed here: only ordinary duties can be planned.
- Click **New Duty** and enter the **Duty Name**, the **Urdu Name** and a **Description**. Click a duty's name to edit it.
- The list shows how many **Shifts** and **Locations** each duty has, and its **Requirements** (see below).
- A duty can be deleted only when nothing uses it: no shifts, locations or teams, no roster or attendance history, and no quality documents, induction templates, audits or corrective actions that name it. The delete icon appears only then. If you try anyway, the message lists what is in the way.

**Shifts.** Click the arrow at the start of a duty's row, then **Add Shift**. Enter the **Name**, the **Urdu Name**, the **Start Time** and the **End Time**. The list shows the duration.
- **The start time matters:** it decides whether a kiosk check-in counts as present or late (see [section 7](#7-attendance)). Without a start time, nobody can be late, and karkuns who don't check in are left unmarked.
- A shift that ends at or before its start time runs past midnight.
- A shift can't be deleted once it has been used: while a team covers it, or if any day of it was ever changed or has attendance records (or it is linked to a visitor stay). The delete icon is hidden then. A shift that has been used can't be moved to another duty either.

**Locations.** In the same expanded row, click **Add Location** and enter its **Name**, for example a gate or a hall. Duty planning is done per **duty location**: a duty together with one of its locations. A duty with no locations can't be planned. A location can't be deleted, or moved to another duty, once it has been used: while a team covers it, or if any day of it was ever changed or has attendance records, or a corrective action names it.

**Teams** (Setup > Teams) are described in [section 5](#5-teams).

**Competencies** (Setup > Competencies). A competency is a skill, qualification, certification, training or behaviour that a duty can need. Examples are first aid or crowd control.
- Click **New Competency**. Enter the name and the category.
- **Valid For (months):** for anything that must be renewed, such as a certificate. Leave it empty if it never expires.
- Click a name to edit it.
- A competency that is used by a duty, a course or a karkun's record can't be deleted. Switch off **Active** instead.

**Quality Settings.** The gear button on Setup > Competencies opens **Quality Settings**. It has one setting:
- **Expiry warning (days):** a competence that expires within this many days shows as **Expiring**. The default is 30.

**Duty requirements** (Setup > Duties & Shifts). The **Requirements** column shows how many competencies each duty needs, for example "2 required". Click it (or **Set**) to open the requirements window. For each requirement:
- choose the competency;
- choose the level: **1 - Basic, 2 - Working, 3 - Proficient, 4 - Expert**;
- tick **Mandatory** if a karkun must have it for the duty.

Click **Add Requirement** to add a row, and the bin icon to remove one. Then click **Save**.

An inactive competency stays on a duty that already had it, but it can't be added to other duties.

If a karkun's teams belong to several duties, their requirements are combined. A competency counts at the highest level any of those duties asks for. It is mandatory if any of them says so.

**Training Courses** (Setup > Training Courses). Click **New Course** and enter:
- the title;
- how it is delivered (Internal or External);
- the duration in hours;
- a description.

**Passing Gives** lists the competencies, and the levels, that a karkun gets by passing the course. Click **Add Competency** for each one. A course that has sessions can't be deleted. Switch off **Active** instead.

**Induction Templates** (Setup > Induction Templates) are described in [section 11](#11-quality-induction-checklists).

**Audit Checklists** (Setup > Audit Checklists) are described in [section 13](#13-quality-duty-readiness-audits).

## 4. Karkuns

**Karkuns** lists the karkuns of Multan.

**Columns:**
- Name, with the photo;
- CNIC Number;
- Contact Number;
- Duties: each team the karkun is on, shown as "Duty - Team". **(CO)** in front means they are a coordinator of that team. Click it to open Setup > Teams;
- action icons: **Print**, **Audit Log** (shown if you have *View Audit Logs*) and **Delete** (shown to super admins only).

**Filter** by name, CNIC number, phone number, blood group, or **Duty/Shift**. Choosing a duty shows the members of its teams. Choosing a shift as well shows the members of the team that covers that shift.

**Several karkuns at once:** tick them, then use the gear menu:
- **Print Selected:** a printable list with name, CNIC, contact number and duties.
- **Download Selected:** a spreadsheet with name, S/O, CNIC, mobile number and blood group.

**Adding a karkun.** There are two buttons, shown if you have *Manage Karkuns*:
- **New Karkun** creates a new person as a karkun of Multan. Use it for someone who isn't in the ERP yet.
- **Add Karkun** makes someone already in the ERP a karkun, for example a visitor or an employee. Search for the person, click **Select**, choose their **City/Mehfil** (Multan is chosen for you) and click **Add Karkun**. Only Multan and its mehfils can be chosen; other cities and mehfils are greyed out. Only people who are not karkuns yet are listed, from any city.

**The New Karkun form** has three sections:

| Section | Fields |
|---|---|
| **Personal Information** | Name, S/O, Age (years), CNIC Number, Blood Group |
| **Contact Information** | Mobile Number, Home Number, Email, Current Address, Permanent Address |
| **Ehad & Education** | Ehad Duration, R/O, Education, Means of Earning |

Name, S/O, Ehad Duration and R/O are required. You must also enter **either the CNIC Number or the Mobile Number**. After you save, the karkun's page opens.

**The karkun page** has these tabs:

| Tab | What it shows |
|---|---|
| **General Info** | The same fields as the New Karkun form, plus **City/Mehfil**, and the photo. Click **Save** after changing anything. Who created and last changed the record is shown at the bottom. |
| **Attendance Sheets** | Monthly duty attendance across all duties, one row per month and duty location and shift: days, present, late, absent, not marked and the percentage. You see it only if you have *View Time & Attendance Data*. |
| **Quality** | Competences, training, induction, documents and the service record (see the Quality sections). You see it only if you have a quality permission. |
| **File Attachments** | General attachments for the karkun |

**The photo** is also used by the attendance kiosk to recognise the karkun. Keep it clear and up to date.

**City/Mehfil.** A karkun's City/Mehfil can be Multan or one of its mehfils. Other cities and mehfils are greyed out in the list. The **Save** button is shown to everyone, but only people with *Manage Karkuns* can save.

**Printing one karkun.** Click the **Print** icon on the list. The page shows the karkun's form with their details and blank spaces to fill in by hand (family details, emergency contact and, for those not originally from Multan, when they moved). Tick **Show Detailed Form** for the longer version. Click **Print**, or **Back** to return.

**Deleting a karkun.** Only a super admin can delete a karkun; the **Delete** icon is shown only to them. Deleting a karkun:
- takes them off every team, including any coordinator role;
- takes them off any future day they were added to or marked off for;
- keeps them on today's and past rosters, with their attendance, because those days already happened.

The karkun's page no longer opens. If a deleted karkun is restored later (Admin > Deleted People), they are **not** put back on their teams: add them again on Setup > Teams. Deleting a karkun here doesn't take them off mehfil duty rosters in the separate Duties and Attendance module.

## 5. Teams

A **team** is a group of karkuns who serve together on one duty. Teams decide who is on the duty roster: the team that covers a shift at a duty location is on duty for that shift, on each member's available days.

Setup > Teams lists every team with its **Coordinators**, its **Duty**, the **Location / Shift** it covers and the number of **Members**. Changes need *Manage Setup Data*; without it, the buttons and member icons are hidden.

**Creating a team**
1. Click **New Team**.
2. Enter the **Name** and choose the **Duty**.
3. Choose the **Location** and **Shift** the team covers, or leave both empty. You must choose both or neither.
4. Add a **Description** if needed, and click **Save**.

**Which shift a team covers:**
- Each location and shift can be covered by only one team. If another team already covers it, you are told which one.
- **Changes apply from tomorrow.** Today's roster is already fixed. A team whose cover starts in the future shows the start date, for example "(from 12 Dec)".
- A team that covers nothing shows **Not assigned**. It still has members, but nobody from it is put on the roster.
- Changing a team's duty clears its location and shift unless you choose new ones from the new duty.
- You can move a team to another location and shift, or another duty, while it covers one. It leaves the old one from tomorrow; past and today's rosters keep it.

**Members.** Click the **Add Member** icon on a team's row and pick a karkun of Multan. A deleted karkun can't be added. Then choose their **Available days** (every day is ticked to start with) and click **Save**. At least one day is needed.

Click the arrow at the start of a team's row to see its members, with their available days, CNIC and contact numbers. For each member:

| Icon | What it does |
|---|---|
| Calendar (**Available days**) | Changes the days of the week the karkun serves with this team |
| Crown (**Make Coordinator** / **Remove as Coordinator**) | Marks or unmarks the karkun as a coordinator of the team. A filled crown means they are a coordinator. |
| **Remove** | Takes the karkun off the team |

**Things to know:**
- Adding or removing a member, or changing their days, affects only **tomorrow onwards**. Past and today's rosters keep the people who were on duty.
- Coordinators don't change the roster. They are shown on the karkun list as **(CO)**, on the service record, and are checked by the duty readiness audits (see [section 13](#13-quality-duty-readiness-audits)).
- A karkun can be on several teams.
- A team can't be deleted while it covers a shift. Edit the team and clear its location and shift first.
- A team can't be deleted while quality documents are set to apply to it (Quality > Documents > **Applies To**). Remove the team from those documents first.

## 6. Duty roster

**Duty Roster** shows who is on duty at one duty location, shift by shift and day by day, with the attendance the kiosk recorded. You need *View Time & Attendance Data* or *Manage Karkuns* to see it, and *Manage Karkuns* to change it. Without *Manage Karkuns*, the planning buttons are hidden.

**Choosing what to see**
- **Duty:** choose the duty, then the location. Only duties that have locations are offered.
- **The date:** the first day shown. It starts on today.
- **3 Days** shows three days with photos. **Week** shows seven days.
- The circular arrow button reloads the data.

Each day is a column, with a block for each shift of the duty. A block shows the shift name, the team that covers it, its members who serve that weekday, and any karkuns added for that day. A team only appears from the day its cover starts. **None** means nobody is on duty. If the duty has no shifts yet, the page says so. Add shifts on Setup > Duties & Shifts.

**Planning future days.** Who is on duty is worked out from the teams. You plan the usual pattern on Setup > Teams, and make changes for single days on the roster:
- **Add a karkun for one day:** click the gear icon on a shift and choose **Add karkun for this day**. Pick the karkun.
- **Take a team member off for one day:** click the **x** next to their name. They stay listed with a cross before their name. Click the tick to add them back.
- **Remove a karkun you added for the day:** click the **x** next to their name.

These changes apply to that day and shift only. Only days after today can be changed.

**Who is on duty on a future day** is worked out like this:
1. the members of the team that covers the shift, on their available days;
2. minus the members taken off for that day;
3. plus the karkuns added for that day.

A deleted karkun is left out, even if a team or a day change still names them.

**Today and earlier days are locked.** Shortly after midnight each day, that day's roster is fixed and nothing more can be planned for it. (If that didn't happen, the day is fixed the first time someone opens the roster or the attendance report for it.) Later changes to teams, or deleting a karkun, don't change a locked day. Locked days show each person's attendance instead of the planning buttons:

| Mark | Meaning |
|---|---|
| **P** | Present |
| **L** | Late |
| **A** | Absent |
| **—** | Not marked yet |

Attendance is marked from the kiosk early the next morning (see [section 7](#7-attendance)). It can't be marked or changed by hand.

**Competence warnings.** The roster shows a warning icon next to a karkun who doesn't meet a **mandatory** competence of that duty (see [section 8](#8-quality-competences-and-the-skills-matrix)). A competence counts as not met when it is:
- missing;
- below the required level;
- expired.

Hover over the icon to see which competences are not met, and the level each one needs.

**The warning never stops you planning.** You can still put the karkun on the duty. It only tells you that they are not fully qualified, so you can decide, or arrange training. Optional (not mandatory) requirements and competences that are only expiring soon don't cause a warning.

## 7. Attendance

**Attendance is recorded by the attendance kiosk.** Karkuns stand in front of the kiosk camera. The kiosk recognises them by their photo and shows:
- their attendance for the month;
- their **Next Duty Today**.

They then press **Check In** or **Check Out**, or **Go back**.

**How check-in works:**
- **Check In** goes to the karkun's first duty of the day (by shift start time) that hasn't ended and that they haven't checked in to yet.
- **Check Out** goes to the duty they most recently checked in to and haven't checked out of.
- Each check-in and check-out time is recorded only once. Pressing the button again doesn't change it.
- A karkun can only check in to a duty they are on that day, as shown on the duty roster.
- A shift without a start or end time stays open for check-in all day. A shift that ends at or before its start time runs past midnight.
- Someone who is both a karkun and an employee sees their duties and their job together.

**How present, late and absent are decided.** Early each morning (at 4 am) the ERP marks the previous day for everyone on the roster who isn't marked yet:
- **Present:** checked in no more than 15 minutes after the shift's start time, or earlier;
- **Late:** checked in more than 15 minutes after the start time;
- **Absent:** did not check in.

If the shift has no start time, a karkun who checked in is marked present, and one who didn't is left **Not marked**. A mark, once made, is never overwritten. HR can't mark or change attendance by hand.

**Attendance Report** gives the monthly totals:
- **Choosing what to see:** choose a duty. You can narrow it to **All locations** or one location, and then to one shift. Choose the month, using the arrows to move between months.
- **Columns:** Name, Location, Shift, **Days** (days on duty), Present, Late, Absent, **Not Marked** and **Percentage**. There is one row for each karkun, location and shift.
- **Percentage** is present plus late, out of the days on duty, rounded. Days not marked count against it.
- Click a name to open the karkun's page.

**Actions** menu:
- **Download as CSV:** the rows as a spreadsheet file, with CNIC and phone number added.
- **Print > Karkuns List:** a printable list of the ticked rows' karkuns.
- **Print > Attendance Sheet:** a printable sheet for the month with name, contact number, duty and attendance percentage. A karkun on several shifts gets one percentage over all their days. Click **Print Data** to print.

The report works the totals out from the daily rosters each time; nothing monthly is stored. There are no printed attendance cards.

Each karkun's **Attendance Sheets** tab shows the same monthly totals for that karkun across all duties.

## 8. Quality: competences and the skills matrix

**About the quality features.** Karkuns are unpaid volunteers, so their quality records are **kept completely separate from HR - Employees**. HR - Karkuns has its own competency list, training courses, documents, induction templates, corrective actions, audits and permissions. Nothing is shared: someone who is both an employee and a karkun has one set of quality records in each module, and a certificate recorded in one doesn't count in the other.

**The duty takes the place of the job.** In HR - Employees, a job says which competences a person needs. In HR - Karkuns, the **duty** says this. A karkun's requirements come from the duties of the teams they are on. A karkun who is on no team has no requirements.

Some HR - Employees features are left out on purpose, because karkuns are volunteers:
- **No appraisals.** The karkun's Quality tab shows a read-only **service record** instead (see [section 15](#15-quality-service-record)).
- **No training effectiveness checks.**
- **No disciplinary register.** Record a conduct concern as a **restricted corrective action** (see [section 12](#12-quality-corrective-actions)). To take someone off a team, use Setup > Teams.
- **Inductions are started by HR.** Karkuns are not hired, so nothing starts an induction by itself.

**The karkun's Quality tab** has these sections. You see only the sections your permissions allow.

| Section | What it shows |
|---|---|
| **Duty Requirements** | What the karkun's duties need, and whether they meet each one. A red number shows how many are not met. |
| **Competence Records** | Every competence recorded for the karkun, including older ones |
| **Training** | The training sessions the karkun was on, with attendance and result |
| **Induction** | The karkun's induction checklist |
| **Documents** | The documents that apply to the karkun, and whether they have acknowledged each one |
| **Service Record** | Teams, duty attendance and a summary of quality records (read-only) |

**Recording what a karkun holds** (karkun page > Quality tab):
1. In **Competence Records**, click **Record Competence**. Or, in **Duty Requirements**, click the **+** icon on a requirement that isn't met.
2. Choose the competency and the level, and enter the date achieved. It can't be in the future.
3. **Expires On** is worked out from the competency's validity. Leave it empty to use the worked-out date, or enter a date, for example the expiry printed on a certificate.
4. Add remarks if needed, then click **Save**.

**The icons on each record:**

| Icon | What it does |
|---|---|
| Paperclip (**Files**) | Opens the record's files, for example a certificate scan |
| **Renew** | Records a newer achievement of the same competency. The new record becomes the current one, and the old one is kept as history, marked **Superseded**. |
| **Edit** | Corrects the level, dates or remarks. Editing clears the verification, because the record has changed. |
| **Verify** | Marks that HR has checked the evidence. A tick appears next to the name. |
| **Delete** | Deletes the record and its files. An older record of the same competency becomes current again. |

The **Source** column shows **Recorded** for records entered by hand and **Training** for records given by passing a course.

**Where a karkun stands.** The Quality tab and the matrix compare each karkun with what their duties require:

| Status | Meaning |
|---|---|
| Met | Held at the required level and still valid |
| Expiring | Met, but expires within the expiry warning period (30 days unless changed) |
| Below Level | Held, but at a lower level than required |
| Expired | No longer valid |
| Missing | Not held |
| Not Required | None of this karkun's duties need it (shown only in the matrix) |

The **Duty Requirements** section also shows which duties need each competency (**Required By**), and the level required and held.

**Quality > Skills Matrix** shows karkuns against the competencies their duties require, with coloured statuses:
- One row per karkun, with their duties. Click a name to open their Quality tab.
- Hover over a cell to see the level held and what is needed.
- The duty box chooses which duties to show. If it is empty, every duty that has requirements is shown.
- The team box narrows the matrix to one team of those duties.
- **Excel** downloads the matrix as shown (the chosen duties and team) as a spreadsheet.
- If no duty has requirements yet, the page says so. Set them on Setup > Duties & Shifts.

**Quality > Expiring Competences** lists competences that have expired or will expire soon, so renewals can be planned.
- Choose the period: expired only, or expired or within 30, 60 or 90 days, or 6 months. It opens on the **Expiry warning (days)** of Quality Settings (30 unless changed); that period is added to the list if it isn't one of the choices.
- You can choose a duty to see only its karkuns.

Unmet mandatory competences also show as warnings on the duty roster (see [section 6](#6-duty-roster)).

## 9. Quality: training

1. **Setup > Training Courses:** set up the courses and what passing each one gives (see [section 3](#3-setting-up)).
2. **Quality > Training > New Session:** enter the following and click **Save**. The session is **Planned**.
   - the course;
   - a title (leave it empty to use the course's title);
   - the **Date**, and the **Last Day** for a session over several days;
   - the trainer: **A karkun** (choose the person), or **External** (enter the name and organisation);
   - the venue and remarks.
3. Open the session and click **Add Attendees** to add karkuns. Only karkuns can attend.
4. After the session, click **Complete**. For each attendee, choose **Present** or **Absent**, and a result: **Pass**, **Fail** or **Not Assessed**. Enter a score or remarks if needed. Someone absent is not assessed.

**What completing does:** everyone who was present and passed gets the course's competencies on their record automatically. The records are dated the day the session ended. If someone already holds a current competency at a higher level, passing the course doesn't lower it.

**Rules:**
- A session can't be completed before its date, or without attendees.
- Only a planned session can be changed. **Edit** changes its details. The **Remove** icon on an attendee takes them off the session.
- **Cancel Session** cancels a planned session, with an optional reason.

**Training Needs** (button on Quality > Training) shows which karkuns need which course. It lists karkuns who have a gap against their duties' requirements: missing, below level, expired or expiring. Each one appears under every active course that would close the gap.
- Choose a duty to narrow the list.
- **Plan Session** opens a new session for that course, with those karkuns already added as attendees.

There is no effectiveness check for karkun training.

## 10. Quality: documents

**Quality > Documents** is the register of controlled documents for karkuns. Categories are Policy, SOP, Code of Conduct, Duty Briefing, Form and Other. The text of each document is written in the ERP, in English and Urdu.

**Adding a document**
1. Click **New Document**. Enter:
   - the document number, for example KR-POL-001;
   - the title;
   - the category;
   - the owner;
   - **Review Every (months):** 12 unless you change it.
2. The document page has three tabs: **Document** (its details and who it applies to), **Revisions** and **Acknowledgements**. On the **Revisions** tab, click **New Revision** and confirm with **Start**. The revision is a **Draft**.
3. Click the revision's number to open the revision's page, which shows only the text. **Back** on that page returns to the **Revisions** tab. The text has two languages: **English**, which is required, and **Urdu**, which is optional. Use the switch above the editor to move between them. Write the text in the editor or draft it with AI. Click **Save** (it saves both languages). Then, back on the **Revisions** tab, click the **Submit for Approval** icon in the revision's row and enter the **Changes** (what changed in this revision). The text can't change after it is submitted.
   - When one language is right, click **Update Urdu from English** (or **Update English from Urdu**). The AI writes the other language to say the same thing, keeping the parts that already match, and shows it so you can check it. **Undo** takes it back until you save.
   - If the English text changes after the Urdu text, the page warns that the Urdu text may be out of date. You can still submit. Updating one language from the other with AI makes them match, so there is no warning then.
   - The AI sidebar beside the text works on the language you are looking at, and has two tabs. While the revision is a draft, **Draft with AI** is a chat with the AI. You can write to it in English or Urdu, and each language keeps its own chat. Say what the document should cover or what to change, and keep going until the text is right: each reply that changes the text puts it straight into the editor (**Undo** takes back the last change). Nothing is saved until you click **Save**, and the chat is not kept after you leave the page.
   - **Review with AI** (on any revision with text) lists suggestions for improving the text. It changes nothing. Approvers can use it on a submitted revision before approving or returning it.
4. An approver opens the revision and clicks one of these:
   - **Approve:** choose the **Effective From** date. The revision becomes current.
   - **Return:** enter what needs changing. The revision goes back to draft so the author can fix and resubmit it.

A new revision starts with the current revision's text, in both languages. Only one revision can be open (draft or submitted) at a time. The **Withdraw** icon in an open revision's row abandons it. Approving a new revision replaces the previous one, which is marked **Superseded**.

**Applies To.** Click **Change** to choose who the document is for:
- **Everyone on these duties:** the karkuns on the teams of those duties;
- **Everyone in these teams;**
- **And these karkuns:** individual karkuns.

It applies to whoever is on those duties and teams at the time.

**Acknowledgements:**
- The list shows everyone the document applies to, and whether they have acknowledged the current revision. Those who haven't are marked **Pending**.
- To record acknowledgements, tick the karkuns who confirmed they have read it, click **Record Acknowledgement**, and choose the date.
- Acknowledgements can only be recorded once a revision is approved.
- **A new revision needs everyone to acknowledge again.**
- The **Remove** icon on an acknowledgement deletes one recorded by mistake.

**Reviews.** When a document is due for review and needs no change, click **Record Review**. The next review is then due one interval later. The list warns about documents due for review. Use the **Only documents due for review** filter to see them.

**Retiring a document:** **Mark Obsolete** retires it. Withdraw any open revision first. **Reactivate** brings it back. The list shows active documents unless you change the status filter.

Each karkun's Quality tab lists the documents that apply to them and whether they have acknowledged each one.

## 11. Quality: induction checklists

1. **Setup > Induction Templates:** click **New Template**. Enter a name and add the checklist items, for example "Safety briefing". Click **Add Item** for each one. An item can be linked to a document or a course.
   - Choose the **Duties** the template is for.
   - A template with no duties is the **default**, for duties that don't have a template of their own. It is marked **Default for other duties**.
   - Each duty can have only one active template, and there can be only one default.
   - A template that has been used can't be deleted. Switch off **Active** instead.
2. **Karkun page > Quality tab > Induction:** click **Start Induction**. Leave **Checklist** empty to use the template for one of the karkun's duties, or the default. Enter the start date.
3. Tick each item as it is done, entering the date and any remarks. Undo a tick with **Not done**. The induction is **Completed** when every item is done.

**Things to know:**
- **HR starts every induction.** Nothing starts one by itself.
- A karkun can have only one open induction at a time. **Cancel Induction** cancels one that was started by mistake. **Start a New Induction** starts another later.
- Items linked to a document or course are **not** ticked by themselves. Tick them once the acknowledgement or training is recorded.
- Changing a template later doesn't change inductions already under way.
- An induction still open **more than 30 days** after it started counts as overdue on the dashboard and in audits.

## 12. Quality: corrective actions

A **nonconformance report (NCR)** records a problem about a duty and makes sure it is fixed. Examples are an incident, a complaint, a grievance or an audit finding. NCRs are numbered like `KNCR-2026-0001`.

**Raising one:** go to **Quality > Corrective Actions** and click **New NCR**. Enter:
- the title and the date raised;
- the **Source**: Duty readiness audit, Incident, Complaint, Grievance or Other;
- the **Severity**: Minor, Major or Critical;
- the duty it is about, and a location of that duty, if any;
- the karkun it is about, if any;
- **What Happened**.

Then click **Raise**.

**Restricted** hides the NCR from everyone except people with the *View Restricted NCRs* permission. Only they see the **Restricted** switch. Use it for conduct concerns and grievances.

**Recording a conduct concern.** HR - Karkuns has no disciplinary register. Instead:
1. Raise an NCR about the karkun.
2. Switch on **Restricted**.

To take the karkun off a team, use Setup > Teams.

**Steps** (shown at the top of the NCR page):

| Step | Button | Needs |
|---|---|---|
| Open → Investigating | **Start Investigation** | |
| → Action planned | **Actions Planned** | A **Root Cause** (enter it with **Edit**) and at least one corrective action |
| → Implemented | **Implemented** | Every action marked done |
| → Verified | **Verify**: "Did the actions work?" | If **No, more action is needed**, remarks are required and the NCR goes back to Action planned |
| → Closed | **Close** | |

**Corrective actions:**
- Click **Add Action** and enter what will be done, the owner (who will do it) and the due date.
- Actions can be added, changed or removed until the NCR is implemented. Once the NCR is at Action planned, click **Mark done** on each action as it is done.
- An action past its due date and not done is marked **Overdue**.

**Other things to know:**
- **Cancel NCR** works at any step before Closed, with a reason.
- **Edit** changes the details while the NCR is not finished.
- The list shows NCRs that are not closed unless you change the status filter. Use the **Only with overdue actions** filter to chase late actions.
- Restricted NCRs show a lock icon.

## 13. Quality: duty readiness audits

Duty readiness audits check that duties are ready: that karkuns hold what their duties need, have read the documents and finished their induction, and that shifts are covered.

**1. Set up a checklist** (Setup > Audit Checklists). Click **New Checklist**, enter a name, and add items with **Add Item**. Each item has a title, optional guidance on how to check it, and either **Checked by the auditor** or an **automatic check** that the ERP works out from the records:

| Automatic check | What it looks for |
|---|---|
| **Mandatory competences held** | Karkuns missing a mandatory competence of their duty, or holding it below the required level |
| **No expired competences** | Karkuns holding an expired competence their duty requires |
| **Documents acknowledged** | Karkuns who haven't acknowledged the current revision of a document that applies to them |
| **Inductions finished within 30 days** | Karkuns whose induction is still open more than 30 days after it started |
| **Every covered shift has a coordinator** | Locations and shifts covered by a team with no member marked as coordinator |
| **Every shift has a team** | Locations and shifts of the duty with no team covering them today. A team assigned today counts from tomorrow. |

Only active checklists can be used for new audits. Changing a checklist doesn't change audits already planned. A checklist that audits use can't be deleted. Switch off **Active** instead.

**2. Plan the audit.** Go to **Quality > Audits** and click **New Audit**. Enter:
- the checklist;
- a title, for example "Urs duty readiness audit";
- the audit date;
- the auditor;
- the duties to audit. Leave the duties empty to audit every duty. Mehfil duties can't be audited here.

Click **Plan**. Audits are numbered like `KAUD-2026-0001`.

**3. Carry it out:**
1. Click **Start Audit**.
2. Click **Run Automatic Checks**. Automatic items are filled in for you:
   - **Conforms** when nothing is found;
   - **Nonconformity** otherwise. The notes say what was found. Affected karkuns are listed and link to their Quality tab. Shift checks name the duty, location and shift.

   You can run the checks again later. Running them again updates the automatic items, except one that already has an NCR. If you recorded a result or notes on an automatic item yourself, they are kept; only the list of affected karkuns is brought up to date.
3. For the other items, click **Record**. Choose the result (Conforms, Nonconformity, Observation or Not applicable) and add notes.
4. For a nonconformity or observation, click **Raise NCR**. Choose the severity, and describe what was found or leave it empty to use the finding's notes. This creates a corrective action linked to the audit:
   - its source is "Duty readiness audit";
   - its title starts with the audit number;
   - if the audit covers one duty, the NCR is about that duty.

   Each finding can have only one NCR.
5. Click **Complete** once every item has a result. The findings can't be changed afterwards.

**Other things to know:**
- **Edit** changes the audit's details while it is planned or in progress.
- **Cancel Audit** cancels a planned or in-progress audit, with a reason.
- Automatic checks marked with a robot icon are filled in by the ERP.

## 14. Quality: dashboard

**Quality > Dashboard** shows the key karkun quality figures. Choose a duty to see only that duty, or leave it on **Every duty**. The date the figures were worked out is shown at the top right.

**Needs attention** lists what to deal with now. Most lines have a **View** link to the page where the work is done. When a duty is chosen, it covers only that duty, like the tiles. It can show:
- karkuns holding an expired competence their duty requires;
- karkuns with a required competence expiring soon;
- documents due for review;
- corrective actions past their due date;
- inductions still open after 30 days (no View link: find them on each karkun's Quality tab);
- shifts covered by a team with no coordinator;
- shifts with no team covering them today;
- open SOP compliance findings (only when **Every duty** is chosen).

If there is nothing to deal with, it says **Nothing needs attention**.

**Figure tiles.** Click a tile to open the matching list, where there is one.

| Group | Tile | What it means |
|---|---|---|
| **Competence** | Karkuns on teams | Karkuns on the teams of the duties shown |
| | Requirements met | Requirements held at the right level and still valid (including expiring ones), out of all requirements of those karkuns |
| | Requirements missing | Requirements not held, or held below the level |
| | Expiring soon | Requirements that will expire within the expiry warning period |
| | Expired | Requirements held but no longer valid |
| **Attendance** (last 90 days) | Present, Late, Absent | Each as a share of the shifts with attendance marked |
| | Karkuns with no duty | Karkuns on the teams who didn't come (present or late) on any day in the period. Being marked absent doesn't count as coming. |
| **Training and induction** | Sessions completed this year | Completed sessions since 1 January (with a karkun of the chosen duty, if one is chosen) |
| | Karkuns trained this year | Karkuns who were present and passed |
| | Open inductions | Inductions not yet finished |
| | Overdue inductions | Inductions open more than 30 days |
| **Documents and corrective actions** | Documents acknowledged | Acknowledgements recorded, out of those needed for the current revisions (with a duty chosen, of that duty's karkuns) |
| | Documents due for review | Active documents whose review date has come. With a duty chosen, only documents that apply to its karkuns; the link still opens every document due, because the Documents page has no duty filter. |
| | Open NCRs | NCRs not yet closed or cancelled, including verified ones awaiting closure |
| | Overdue actions | Corrective actions past their due date and not done |
| | NCRs awaiting closure | Verified NCRs that haven't been closed |

Restricted NCRs are counted only if you can see them.

**By duty** is a table with a row for each duty. It shows the number of karkuns and their requirements: required, met, met %, missing, expiring and expired. It also shows present, late and absent percentages over the same 90 days.

**Excel** downloads the same figures as a spreadsheet. Restricted NCRs are counted in it only if you can see them, as on the page.

## 15. Quality: service record

There are no appraisals for karkuns. The **Service Record** section of the karkun's Quality tab gives a read-only summary of their service instead. Nothing in it is entered by hand: it is worked out from the duty and quality records.

It shows:
- **First Duty** and **Last Duty:** the first and last dates the karkun was on duty;
- **Current Competences:** competences held that haven't expired;
- **Training Sessions:** how many were attended and passed;
- **Inductions Completed;**
- **Documents Acknowledged:** out of those that apply to them;
- **Teams:** the teams they are on, with the duty, location and shift, and a **Coordinator** tag where they coordinate the team;
- **Attendance**, for **All time** and the **Last 12 months**: days on duty, shifts, present, late, absent and unmarked. **Reliability** is the share of marked shifts where they were present or late.
- **Completed training sessions**, with the date, attendance and result.

You need *View Quality Records* or *Manage Quality Records* to see the service record. *View Karkuns* or *Manage Karkuns* alone is not enough, because it includes training results.

## 16. AI features

The AI features are the same as in HR - Employees, but they work only on karkun data. Spending on AI is shared with HR - Employees and set in Admin > AI Settings. If the AI is not set up on the server, the pages say so.

**AI Assistant** (top of the menu). Ask questions about karkuns in plain language, for example "How many karkuns are there in each team?" or "Which karkuns were absent most often this month?". You need the *Use AI Assistant* permission.
- The assistant looks the answer up itself, and sees only what your other HR - Karkuns permissions let you see. Without *View Time & Attendance Data*, for example, it can't answer questions about attendance. It never sees CNIC numbers, phone numbers, addresses or any employment or pay details.
- It sees karkuns of Multan only, as the Karkuns list does.
- It can show a table or figures below its answer, and cards for up to six karkuns with a link to each karkun's page. **Download** saves a table as a CSV file. Tables are kept for 24 hours; after that, **Run Again** looks the figures up again.
- It can search the approved karkun documents (their English text) and quote them.
- **Conversations** lists your earlier conversations. They are private to you and kept for 90 days after the last message. **New** starts another one.
- Check important figures before acting on them.

**SOP compliance rules.** Turn what an SOP says into checks the ERP runs every night.
- On an approved document, click **Compliance Rules**. **Propose Rules with AI** reads the document's English text and suggests rules, with how many cases each finds today. Tick the ones you want and add them. You can also add a rule by hand: choose a standard check, or write a data query.
- The standard checks are: mandatory competence missing, required competence expired, document not acknowledged, induction overdue, training refresher overdue, and NCR open too long. Checks about karkuns can be limited to some duties; otherwise they cover every duty.
- New rules are **Drafts**. Someone with *Approve Documents* approves them; only approved rules are checked. Changing an approved rule sends it back to draft.
- Every night (and when you click **Check** on a rule, or **Check All Now**), each approved rule lists what it finds on **Quality > SOP Findings**. A finding stays until the problem is fixed. You can **Dismiss** it with a reason (for an agreed exception), or **Raise NCR** to open a corrective action, which links back to the rule.
- When a new revision of the SOP is approved, its rules show **Needs Review**. Check that each still holds and click **Reviewed**, or change or retire it.

## 17. Files

**General attachments** for a karkun go on the karkun page's **File Attachments** tab.

**Quality files.** These records can carry files:
- competence records (the paperclip icon);
- training sessions;
- NCRs;
- audits.

Open the **Files** section and click **Add a File**. Click the download icon to open a file.

- **Allowed files:** PDF, images, Word, Excel, text and CSV, up to **10 MB** each.
- **Locked files:** some files can no longer be changed:
  - files on a closed or cancelled NCR;
  - files on a completed or cancelled audit.
- **Who can see files:** you need permission for the kind of record to see or add its files. Files on restricted NCRs are only visible to people who can see restricted NCRs.

## 18. Audit logs

**Administration > Audit Logs** lists every change made in HR - Karkuns, newest first: what was changed, when, by whom, and the values. You need the *View Audit Logs* permission. It includes changes to:
- karkuns and their personal details;
- duties;
- competencies and competence records;
- courses and sessions;
- documents, revisions and acknowledgements;
- inductions and their templates;
- NCRs;
- audit checklists and audits;
- SOP rules and findings;
- quality files.

Click an entry to open the record, where it has a page. The **Audit Log** icon on the karkun list opens the log for that karkun only. Use the **Filter** to look up one record by its **Entity ID**.

Changes to a restricted NCR are listed without their details.

## 19. Who can do what

HR - Karkuns has no fixed roles. What you can do depends only on the **permissions** you hold. You can be given them directly, through an HR - Karkuns user group, or through a committee. They are separate from the HR - Employees permissions.

| Permission | Lets you |
|---|---|
| **Karkuns** | |
| View Karkuns | See karkuns and their pages, duties and teams; print and download karkun lists |
| Manage Karkuns | Everything in View Karkuns, plus add, edit and promote karkuns, change photos and attachments, and see and change the duty roster (add a karkun for a day, take a member off for a day, put them back) |
| **Time & Attendance** | |
| View Time & Attendance Data | See the duty roster and its competence warnings, the attendance report, and the Attendance Sheets tab on a karkun's page (only this permission shows that tab) |
| **Quality** | |
| View Quality Records | See every quality page, including the Dashboard and the service record, except restricted NCRs; download the Skills Matrix and Dashboard spreadsheets |
| Manage Quality Records | Record, renew, edit, verify and delete competence records; plan, change, complete and cancel training sessions; start, tick and cancel inductions; create documents and revisions, write their text (with Draft with AI), submit and withdraw them, set who documents apply to, record acknowledgements and reviews, mark documents obsolete; raise and work NCRs and their actions; plan and carry out audits; add and remove their files; propose, add, change, retire and check SOP rules, and dismiss findings or raise NCRs from them |
| Approve Documents | Approve or return submitted revisions, record reviews, use Review with AI, and approve SOP rules |
| View Restricted NCRs | See restricted NCRs and their files, and mark an NCR restricted |
| **AI Assistant** | |
| Use AI Assistant | The AI Assistant page, which sees only what your other permissions let you see, and translating in the Transcribe panel |
| **Setup Data** | |
| View Setup Data | See the Setup lists: duties, shifts, locations, teams, competencies, training courses, induction templates, audit checklists, and Quality Settings |
| Manage Setup Data | Everything in View Setup Data, plus change the Setup lists, including team members, days, coordinators and which shift they cover, and duty requirements |
| **Administration** | |
| View Audit Logs | The Audit Logs page |
| Manage Permissions | The Permissions page |

Only a **super admin** can delete a karkun.

**Things to know:**
- **Manage includes View.** Every *Manage* permission includes its *View* permission. For example, *Manage Quality Records* lets you see every quality page, including the Dashboard, and *Manage Setup Data* lets you see the Setup lists.
- **Seeing without a setup permission.** Other pages need some setup lists for their pickers, so some setup lists show without it: duties and teams with *View Karkuns* or *Manage Karkuns*, duties, shifts and locations with *View Time & Attendance Data*, and the quality lists (competencies, courses, templates, checklists) with *View Quality Records* or *Manage Quality Records*.
- **Buttons you can't use** are hidden: for example **New Karkun**, **Add Karkun**, the roster's planning buttons, and the Duties & Shifts and Teams buttons. The karkun page's **Save** button is the exception: it is always shown, and saving is refused with a message if you don't hold *Manage Karkuns*.
- **The menu** still lists every page to everyone who can open HR - Karkuns.
- **Separating duties.** The ERP does **not** stop someone who holds both *Manage Quality Records* and *Approve Documents* from approving their own revision. If you want separation, give these permissions to different people.

**Giving people access.** People with *Manage Permissions* see **Administration > Permissions**. It has two tabs.

The **Permissions** tab lists every HR - Karkuns permission, grouped under **Karkuns**, **Time & Attendance**, **Quality**, **AI Assistant**, **Setup Data** and **Administration**, with the users, groups and committees that hold it. Hover over a permission's name to see what it allows.
- **Give a permission:** click the icons at the end of its row: **Add user** (search karkuns of Multan who have an active user account), **Add group** (an HR - Karkuns user group) or **Add committee**.
- **Take it away:** click the **x** on a tag and confirm.

The **User Groups** tab lets you create groups, such as "Roster planners", and add people to them:
- **New User Group:** enter a name and a description.
- The icons on a group's row **Add user**, **Edit group** and **Delete group**. Click the **x** on a user's tag to remove them.
- Give a group its permissions on the **Permissions** tab, with **Add group**. Everyone in the group has the group's permissions.
- A group with users can't be deleted. Remove its users first.

## 20. Common questions

**I can't see HR - Karkuns in the menu.** You have no HR - Karkuns permission. Ask whoever manages HR - Karkuns permissions.

**A page opens but shows an error or nothing.** Every page appears in the menu, but you need its permission to use it.

**I can't see the New Karkun, Delete or planning buttons.** Buttons are shown only to people who hold the permission for them. Only a super admin sees **Delete** on the karkun list.

**A karkun is missing from the Karkuns list.** The list shows karkuns of Multan only. Check the person's City/Mehfil. If they are in the ERP but not a karkun yet, use **Add Karkun**.

**The person I want to add isn't in the Add Karkun list.** That list shows only people who are not karkuns yet. If they are already a karkun of another city, they won't appear there or in the karkun list, and HR - Karkuns can't change them.

**I can't choose a city other than Multan.** HR - Karkuns is for the karkuns of Multan only. Only Multan and its mehfils can be chosen.

**A deleted karkun was restored but isn't on the roster.** Restoring doesn't put them back on their teams. Add them again on Setup > Teams.

**I can't save a new karkun.** Enter the name, S/O, Ehad Duration and R/O, and either the CNIC Number or the Mobile Number.

**A karkun isn't on the duty roster.** Check that they are a member of the team that covers that location and shift (Setup > Teams), and that the day is one of their available days. Team changes start from tomorrow. For a one-off, use **Add karkun for this day** on the roster.

**I can't change today's roster.** Today and earlier days are locked. Only days after today can be changed.

**A duty doesn't appear on the Duty Roster.** It has no locations. Add one on Setup > Duties & Shifts.

**I can't delete a shift, location, team or duty.** The message says what is in the way.
- A shift or location can't be deleted once it has been used: covered by a team, changed for a day, or on any day's attendance.
- A team can't be deleted while it covers a shift (clear its location and shift first) or while quality documents apply to it.
- A duty can be deleted only when nothing uses it: shifts, locations, teams, rosters and attendance, or quality records.

**Someone's attendance is wrong.** Attendance comes only from the kiosk and can't be edited. Check the shift's start time, and that the karkun checked in to the right duty. A karkun with no check-in is marked absent the next morning.

**The kiosk says there is no duty to check in for.** The karkun isn't on today's roster for any shift that hasn't ended yet. Check the duty roster. Opening today on the roster also fixes today's roster if that didn't happen after midnight.

**Why are some days Not marked?** The shift has no start time and the karkun didn't check in, or the next morning's marking hasn't run yet.

**How do I record a conduct concern about a karkun?** Raise an NCR about the karkun and switch on **Restricted** (you need *View Restricted NCRs*). Only people with that permission will see it. To take the karkun off a team, use Setup > Teams.

**Why does the roster still let me plan a karkun who isn't qualified?** The roster only warns. It never blocks, so the people planning the duty can decide. Arrange training or record the competence to clear the warning.

**Does an employee's first-aid certificate count for their karkun duties?** No. HR - Employees and HR - Karkuns keep separate records. Record the certificate again on the karkun's Quality tab, using the HR - Karkuns competency.

**A karkun has no requirements on their Quality tab.** They are on no team, or their teams' duties have no requirements. Set requirements on Setup > Duties & Shifts, or add the karkun to a team.

**Why didn't a karkun get the competence after training?** They must be marked present and passed, and the course must list the competency under **Passing Gives**. If they already held it at a higher level and it hadn't expired, their level stays the same.

**Why wasn't an induction started for a new karkun?** HR starts every karkun induction by hand. Open the karkun's Quality tab and click **Start Induction**.

**The induction says there is no active template.** No active template is linked to the karkun's duties, and there is no default template. Create one under Setup > Induction Templates.

**I can't submit a document revision.** Write and save its English text first.

**The AI Assistant can't answer my question.** It sees only what your permissions let you see, and karkuns of Multan only. It never sees personal identifiers or employment details.

**I can't see the Dashboard.** It needs *View Quality Records* or *Manage Quality Records*.

**Why can't I see an NCR?** It is restricted, and you need *View Restricted NCRs* to see it.

**I can't delete a competency, course, template or checklist.** It is in use. Switch off **Active** instead.

**My save was refused because someone else changed the record.** Reload the page and make your change again.

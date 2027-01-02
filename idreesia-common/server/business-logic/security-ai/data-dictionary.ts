import { type AiAccess, readableCollections } from './access-policy';

/**
 * What the assistant knows about the Security data, one entry per collection in the
 * access policy. The system prompt includes only the entries the user may read.
 *
 * Keep in step with server/schemas/security and constants/security. access-policy.test.ts
 * checks that every collection in the policy has an entry, and that the statuses and
 * types are all named here.
 */

export const DATA_DICTIONARY_INTRO = `All ids are strings (e.g. "SC8XRzAD6KMfLaA6z"), not ObjectIds. Dates are BSON dates, written in queries as {"$date": "2026-01-01T00:00:00Z"}; "$$NOW" is the current time. The organisation is in Pakistan (UTC+5): give $dateToString, $dateTrunc and $dayOfWeek the timezone "Asia/Karachi". Fields ending in By (createdBy, reportedBy, closedBy, issuedBy, …), and the "by" inside lists, are ids of staff accounts whose names can't be looked up. A field that isn't set is missing or null: test it with { "field": null }, not $exists. Join with $lookup on the _id of the other collection. A collection that isn't described here can't be read by this user, even if a field refers to it.`;

export const DATA_DICTIONARY: Record<string, string> = {
  'common-people': `## common-people
People. Fields ending in personId, PersonId, visitorId or karkunId refer to it.
- To get the name of a person a record refers to: { "$lookup": { "from": "common-people", "localField": "<the id field>", "foreignField": "_id", "as": "person" } }, then sharedData.name. That is all there is for people who aren't visitors.
- Only users who can see visitors can also query it directly, and then it has the visitors only: sharedData.name, sharedData.parentName (father's or husband's name), sharedData.birthDate, sharedData.ehadDate (dates), sharedData.referenceName, sharedData.educationalQualification, sharedData.meansOfEarning, visitorData.city, visitorData.country (free text; compare ignoring case), visitorData.otherNotes, createdAt (when they were registered).
- Two people can share a name: group and join by _id, not by name.`,

  'security-visitor-stays': `## security-visitor-stays
Night stays of visitors.
- visitorId → common-people._id, cardNumber (e.g. "NS-2612-0042"; missing on old ones), boothId → security-booths._id.
- fromDate, toDate: the first and last day, as dates at the start and the end of the day. numOfDays. A stay covers a day when fromDate is before the end of it and toDate after its start.
- stayReason: nishast-duty | nishast-duty-co | team-visit | team-visit-co | security-duty | waiting-for-response (waiting for a letter's response) | construction-duty. stayAllowedBy: a name. dutyId and shiftId are HR records that can't be looked up.
- cancelledDate: only when cancelled. Leave cancelled stays out of counts unless asked.`,

  'security-visitor-cards': `## security-visitor-cards
Cards for baggage or a vehicle that Security keeps for a visitor.
- visitorId → common-people._id, cardType: baggage | parking, cardNumber (e.g. "BAG-2612-0042"), boothId → security-booths._id.
- status: issued (still out, whenever it was issued) | returned | cancelled (issued by mistake). issuedAt, returnedAt, cancelledAt.
- baggage: baggageDetails, bagLocation. parking: vehicleType: bicycle | motorcycle | car, registrationNumber.
- returnedToName: only when someone else collected it.`,

  'security-booths': `## security-booths
- name, code, boothType (what it issues): night-stay-card | baggage-card | parking-card.`,

  'security-incidents': `## security-incidents
- incidentNo: how users refer to it. title, description, immediateActionTaken. occurredAt, reportedAt.
- categoryId → security-incident-categories._id. severity: low | medium | high | critical.
- status: reported → investigating → action-planned → implemented → verified → closed, or cancelled. Every status but closed and cancelled is open. acknowledgedAt, implementedAt, closedAt, cancelledAt, noActionReason, cancellationReason.
- source: direct | inspection | drill | security-server-alert.
- Where: eventId → security-events._id, boothId → security-booths._id, areaId → security-areas._id, locationText. riskId → security-risks._id: the risk that came true.
- people: [{ role: victim | witness | suspect | reporter | responder | other, personId (→ common-people._id) or name, notes }].
- timeline: [{ at, text }].
- investigatorPersonId → common-people._id, findings, rootCause, rootCauseCategory: people | process | equipment | environment | external, contributingFactors: [text].
- actions: [{ type: containment | corrective | preventive, description, ownerPersonId → common-people._id, dueDate, completedOn, remarks }]. An action is overdue when it has no completedOn, dueDate is before now and the incident is open.
- verifications: [{ effective (bool), remarks, verifiedOn }]. reopenings: [{ reason, at }].
- isRestricted (bool).`,

  'security-incident-categories': `## security-incident-categories
- name, description, defaultSeverity: low | medium | high | critical, isActive.`,

  'security-areas': `## security-areas
Parts of the premises.
- name, description, isActive.`,

  'security-event-reviews': `## security-event-reviews
What an event's incidents taught.
- _id → security-events._id (the same id), lessonsLearned.`,

  'security-restrictions': `## security-restrictions
The ban / watch list. It is not the security server's list of profiles.
- personId (→ common-people._id) or name. type: banned (may not come in) | watch (let in, but watched). reason. scope: all-premises | events-only.
- status: active | lifted. effectiveFrom, effectiveTo (missing = no end). One is in force when status is active, effectiveFrom is not after now, and effectiveTo is missing or not before now. liftedAt, liftedReason.
- incidentIds: [→ security-incidents._id].`,

  'security-lost-found-items': `## security-lost-found-items
- itemNo, kind: lost (someone reported losing it) | found (it was handed in), description, occurredAt, reportedAt.
- status: open | matched (a lost and a found one belong together: matchedItemId → security-lost-found-items._id) | returned | disposed. matchedAt, returnedAt, disposedAt, returnNote, disposalNote.
- eventId → security-events._id, areaId → security-areas._id, locationText, storedAt (the place it is kept, not a date), contactName, returnedToName.`,

  'security-risks': `## security-risks
The risk register.
- riskNo, title, description, controls: [text], status: active | closed, closedAt, closureReason.
- likelihood and impact: 1 (lowest) to 5. The score is likelihood × impact: 1-4 low, 5-9 medium, 10-16 high, above 16 critical. residualLikelihood, residualImpact: after the controls; when both are set, they give the current level.
- eventId → security-events._id, areaId → security-areas._id, ownerPersonId → common-people._id.
- reviewDate: when the next review is due; overdue when it is before now and the risk is active. reviews: [{ at, notes }].`,

  'security-inspections': `## security-inspections
- inspectionNo, title, inspectionDate, checklistId → security-inspection-checklists._id, checklistName.
- status: planned | in-progress | completed | cancelled. startedAt, completedAt, cancelledAt, cancellationReason.
- inspectorPersonId → common-people._id, boothId → security-booths._id, areaId → security-areas._id, eventId → security-events._id.
- findings: [{ title, guidance, result: pass | fail | not-applicable (missing = not checked yet), notes, incidentId → security-incidents._id (the incident raised from it) }]. Use $unwind: "$findings" to count results.`,

  'security-inspection-checklists': `## security-inspection-checklists
- name, items: [{ title, guidance }], isActive.`,

  'security-drills': `## security-drills
- drillNo, title, drillType: evacuation | fire | lockdown | medical | other, conductedAt, participants (a number), durationMinutes, observations.
- outcome: satisfactory | needs-improvement | failed. incidentIds: [→ security-incidents._id].
- eventId → security-events._id, areaId → security-areas._id, coordinatorPersonId → common-people._id.`,

  'security-events': `## security-events
- name, eventDate.`,

  'security-event-duties': `## security-event-duties
- name, urduName.`,

  'security-event-karkuns': `## security-event-karkuns
The karkuns on duty at an event, one record for each duty.
- eventId → security-events._id, karkunId → common-people._id, dutyId → security-event-duties._id, dutyDetail.`,

  'security-server-alerts': `## security-server-alerts
Each time the security server recognised a profile's face on a camera. It can be wrong, so call it a possible match unless it was reviewed as correct.
- profileId → security-server-profiles._id, profileName, profileIsTest (bool; leave test ones out unless asked), channelId → security-server-channels._id, channelName, timestamp (when it was seen), similarityScore.
- review: CORRECT | FALSE_POSITIVE (missing = not reviewed), reviewedAt.
- faceSizePx, faceQualityScore (0-100), faceQualityReasons: [text].`,

  'security-server-profiles': `## security-server-profiles
People the security server looks for on the cameras. Not the ban / watch list.
- name, isTest (bool), images: [{ uploadedAt }] (the photos themselves are hidden), createdAt.`,

  'security-server-channels': `## security-server-channels
Camera feeds.
- name, enabled (bool), similarityThreshold, recognitionFps, minFaceSizePx, minFaceQuality.`,

  'security-server-usage-server-stats': `## security-server-usage-server-stats
Load of the security server, one record for every 5 minutes; only recent ones are kept.
- bucketStart, bucketMinutes, coveredSeconds, activeChannels, inferenceBusyAvgPct, inferenceBusyMaxPct, gpuUtilAvgPct, gpuUtilMaxPct, gpuMemUsedMb, gpuMemTotalMb, cpuAvgPct (percent of one core: 250 is 2.5 cores), cpuCores, eventLoopLagP95Ms, eventLoopLagMaxMs.`,

  'security-server-usage-channel-stats': `## security-server-usage-channel-stats
The same for one channel, counted over the 5 minutes.
- bucketStart, bucketMinutes, channelId → security-server-channels._id, frameWidth, frameHeight, framesRead, framesProcessed, skippedFps, skippedBusy, readFailures, reconnects, faces, skippedFaceSize, skippedFaceQuality, inferenceMs.`,
};

/** The dictionary for one user's prompt. */
export function dataDictionaryFor(access: AiAccess) {
  const readable = readableCollections(access);
  if (readable.length === 0) return '';
  return [DATA_DICTIONARY_INTRO, ...readable.map(c => DATA_DICTIONARY[c])].join('\n\n');
}

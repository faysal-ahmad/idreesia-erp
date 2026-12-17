interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface VisitTraveller {
  personId: string;
  isLead: boolean;
}

export interface VisitDocument extends Audited {
  _id: string;
  title: string;
  purpose?: string;
  startDate: string;
  endDate: string;
  travelArrangements?: string;
  travellers: VisitTraveller[];
  status: string;
  completedAt?: Date;
  completedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string;
  version: number;
}

export interface VisitPerson {
  personId: string;
  met?: boolean;
}

export interface VisitLocationDocument extends Audited {
  _id: string;
  visitId: string;
  locationId: string;
  visitDate: string;
  visitTime?: string;
  people: VisitPerson[];
  othersMet?: string;
  remarks?: string;
  status: string;
  skipReason?: string;
  notes?: string;
  notesUpdatedAt?: Date;
  notesUpdatedBy?: string;
  version: number;
}

export interface VisitActionItemDocument extends Audited {
  _id: string;
  visitId: string;
  visitLocationId: string;
  locationId: string;
  title: string;
  description?: string;
  assigneeId?: string;
  dueDate?: string;
  status: string;
  completedAt?: Date;
  completedBy?: string;
}

export interface TeamMemberDocument extends Audited {
  _id: string;
  personId: string;
}

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  phone: string;
  lastDonationDate: string; // ISO format
  isAvailable: boolean;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface EmergencyRequest {
  id: string;
  bloodGroup: BloodGroup;
  location: string;
  requestedAt: string;
  requesterName: string;
}

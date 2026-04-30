import { Donor, BloodGroup } from './types';

export const MOCK_DONORS: Donor[] = [
  {
    id: '1',
    name: 'Rahul Sharma',
    bloodGroup: 'O+',
    phone: '+91 98765 43210',
    lastDonationDate: '2025-10-15', // More than 90 days ago
    isAvailable: true,
    location: {
      lat: 28.6139,
      lng: 77.2090,
      address: 'New Delhi, Delhi'
    }
  },
  {
    id: '2',
    name: 'Anjali Gupta',
    bloodGroup: 'B+',
    phone: '+91 87654 32109',
    lastDonationDate: '2026-03-20', // Less than 90 days ago
    isAvailable: true,
    location: {
      lat: 28.6139,
      lng: 77.2090,
      address: 'Noida, UP'
    }
  },
  {
    id: '3',
    name: 'Vikram Singh',
    bloodGroup: 'A-',
    phone: '+91 76543 21098',
    lastDonationDate: '2025-08-01', 
    isAvailable: false, // Not available toggle
    location: {
      lat: 28.5355,
      lng: 77.3910,
      address: 'Gurugram, Haryana'
    }
  },
  {
    id: '4',
    name: 'Priya Verma',
    bloodGroup: 'AB+',
    phone: '+91 65432 10987',
    lastDonationDate: '2025-12-10', 
    isAvailable: true,
    location: {
      lat: 28.4595,
      lng: 77.0266,
      address: 'Dwarka, Delhi'
    }
  },
  {
    id: '5',
    name: 'Mohit Reddy',
    bloodGroup: 'B+',
    phone: '+91 91234 56789',
    lastDonationDate: '2025-11-20', 
    isAvailable: true,
    location: {
      lat: 28.6139,
      lng: 77.2090,
      address: 'Delhi Cantt'
    }
  }
];

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

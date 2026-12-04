// The four team members and their ORDER are fixed.
import ayman from '../assets/team/ayman.jpg';
import islam from '../assets/team/islam.jpg';
import saleh from '../assets/team/saleh.jpg';
import hisham from '../assets/team/hisham.jpg';

export interface Member { id: 'ayman' | 'islam' | 'saleh' | 'hisham'; name: string; photo: string }

export const TEAM: Member[] = [
  { id: 'ayman',  name: 'Ayman Amoudi',    photo: ayman },
  { id: 'islam',  name: 'Islam Njadat',    photo: islam },
  { id: 'saleh',  name: 'Saleh Khamayseh', photo: saleh },
  { id: 'hisham', name: 'Hisham al-Sharu', photo: hisham },
];

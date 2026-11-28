import { ImageSourcePropType } from 'react-native';

export type Category = 'Finance' | 'Gestion';

export type Session = {
  id: string;
  title: string;
  minutes: number;
  categories: Category[];
  thumb: ImageSourcePropType;
  /** Vidéo d'exemple : remplacez ces liens par les vraies vidéos de formation Halisi. */
  url: string;
  description: string;
  points: string[];
};

const SAMPLE = 'https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_320x180.mp4';

export const SESSIONS: Session[] = [
  {
    id: 's1',
    title: 'Gestion financière de votre exploitation',
    minutes: 15,
    categories: ['Finance', 'Gestion'],
    thumb: require('../../assets/images/thumb1.jpg'),
    url: SAMPLE,
    description: 'Apprenez à suivre vos entrées et sorties d’argent pour prendre de meilleures décisions.',
    points: ['Noter chaque vente et chaque dépense', 'Séparer l’argent de la ferme de celui de la famille', 'Construire une petite réserve'],
  },
  {
    id: 's2',
    title: 'Réussir sa demande de crédit',
    minutes: 10,
    categories: ['Finance'],
    thumb: require('../../assets/images/thumb3.jpg'),
    url: SAMPLE,
    description: 'Comprendre l’évaluation du risque et présenter une demande solide.',
    points: ['Choisir un montant adapté à votre budget', 'Comprendre la mensualité', 'Rembourser à temps pour obtenir plus'],
  },
];

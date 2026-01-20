
export interface Corsista {
  id: string;
  cognomeNome: string;
  dataNascita: string;
  email: string;
  cellulare: string;
  luogoProvenienza: string;
  titolo: string;
  password: string;
  userName: string;
  nroCorso: string;
  note: string;
}

export type CorsistaField = keyof Corsista;

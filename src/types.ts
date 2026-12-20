export interface Team {
  name: string;
  points: number;
  mistakes: number;
}

export interface Answer {
  trig: boolean;
  ans: string;
  pnt: number;
}

export interface Round {
  played?: boolean;
  answers: Answer[];
  multiply: number;
  question: string;
}

export interface FinalRoundAnswer {
  0: string; // Answer text
  1: number; // Points
  [index: number]: string | number;
}

export interface FinalRound {
  answers: FinalRoundAnswer[];
  question: string;
  selection: number;
  points: number;
  input: string;
  revealed: boolean;
}

export interface PointAward {
  id: number;
  round: number;
  team: number;
  points: number;
}

export interface Game {
  draw?: import("./TeamDraw").Draw;
  bankName?: string;
  score_revision: number;
  point_awards?: PointAward[];
  settings: {theme:string; logo_url?:string; hide_questions:boolean};
  // Teams
  teams: Team[];

  // Game state
  title: boolean;
  title_text: string;
  point_tracker: number[];

  // Round management
  round: number;
  rounds: Round[];

  // Final round properties
  is_final_round: boolean;
  is_final_second: boolean;
  hide_first_round: boolean;
  final_round: FinalRound[];
  final_round_2: FinalRound[];
  final_round_timers: number[];

}

export interface WSEvent { action:string; team?:number; round?:number; score_revision?:number; data?:unknown; }

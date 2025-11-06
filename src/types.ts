export interface NewsletterComponent {
  id: string;
  html: string;
}

export interface Email {
  id: string;
  name: string;
  components: NewsletterComponent[];
}

export interface EmailStep {
  type: "email";
  id: string;
  emailId: string;
}

export interface WaitStep {
  type: "wait";
  id: string;
  days: number;
}

export type ScenarioStep = WaitStep | EmailStep;


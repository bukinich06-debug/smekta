export interface IWorkExpense {
  id: number;
  projectId: number;
  estimateItemId: number | null;
  extraWorkId: number | null;
  date: Date;
  amount: number;
  comment: string | null;
  addedById: number;
  createdAt: Date;
}

export interface ICreateWorkExpenseInput {
  projectId: number;
  estimateItemId?: number | null;
  extraWorkId?: number | null;
  date: Date;
  amount: number;
  comment?: string | null;
}

export interface IUpdateWorkExpenseInput {
  date?: Date;
  amount?: number;
  comment?: string | null;
}

export interface ISaldoLineExpense {
  id: number;
  date: Date;
  amount: number;
  comment: string | null;
}

export interface ISaldoLine {
  id: number;
  name: string;
  done: boolean;
  price: number;
  spent: number;
  /** null when line is not done and has no expenses */
  diff: number | null;
  expenses: ISaldoLineExpense[];
}

export interface ISaldoEstimateSection {
  id: number;
  name: string;
  lines: ISaldoLine[];
}

export interface ISaldoBlockTotals {
  price: number;
  spent: number;
  diff: number;
}

export interface ISaldoMovement {
  id: number;
  date: Date;
  workName: string;
  comment: string | null;
  amount: number;
}

export interface ISaldoSummary {
  receivedDone: number;
  spentFact: number;
  inPocket: number;
  marginPercent: number | null;
}

export interface IProjectSaldo {
  projectId: number;
  discountPercent: number | null;
  summary: ISaldoSummary;
  estimateSections: ISaldoEstimateSection[];
  estimateTotals: ISaldoBlockTotals;
  extraWorks: ISaldoLine[];
  extraTotals: ISaldoBlockTotals;
  movements: ISaldoMovement[];
}

export interface ISaldoEstimateItemInput {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
  sortOrder: number;
  hasActItem: boolean;
}

export interface ISaldoEstimateSectionInput {
  id: number;
  name: string;
  sortOrder: number;
  items: ISaldoEstimateItemInput[];
}

export interface ISaldoExtraWorkInput {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
  status: 'PENDING' | 'AGREED' | 'DONE' | 'REJECTED';
  date: Date;
}

export interface ISaldoExpenseInput {
  id: number;
  estimateItemId: number | null;
  extraWorkId: number | null;
  date: Date;
  amount: number;
  comment: string | null;
}

export interface IComputeSaldoInput {
  projectId: number;
  discountPercent: number | null;
  estimateSections: ISaldoEstimateSectionInput[];
  extraWorks: ISaldoExtraWorkInput[];
  expenses: ISaldoExpenseInput[];
}

export interface IWorkExpenseRepository {
  getByProjectId(projectId: number): Promise<IWorkExpense[]>;
  getById(id: number): Promise<IWorkExpense | null>;
  create(input: ICreateWorkExpenseInput, addedById: number): Promise<IWorkExpense>;
  update(id: number, input: IUpdateWorkExpenseInput): Promise<IWorkExpense>;
  delete(id: number): Promise<void>;
}

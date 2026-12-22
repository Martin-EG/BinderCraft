export interface FileFieldProps {
  readonly label: string;
  readonly hint: string;
  readonly accept: string;
  readonly error?: string | undefined;
  readonly onSelect: (file: File) => void;
}

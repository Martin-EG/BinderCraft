export interface FileFieldProps {
  readonly accept: string;
  readonly browseLabel: string;
  readonly dropLabel: string;
  readonly error?: string | undefined;
  readonly hint: string;
  readonly isRepeatable?: boolean;
  readonly label: string;
  readonly onSelect: (file: File) => void;
  readonly separatorLabel: string;
}

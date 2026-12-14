/** Sample copy for the form controls, from the Kalka Textarea, Select, Checkbox, Radio and Switch designs. */
export const changeReason = {
  label: 'Reason for the change',
  value: 'Vendor moved the delivery window to Thursday, so the PO date needs updating.',
  helperText: 'Visible to approvers.',
  error: 'Add a reason before saving.',
  maxLength: 500,
}

export const costCentre = {
  label: 'Cost centre',
  value: 'cc-4120',
  options: [
    { value: 'cc-4120', label: 'CC-4120 Field operations' },
    { value: 'cc-4210', label: 'CC-4210 Facilities' },
    { value: 'cc-5300', label: 'CC-5300 Procurement' },
  ],
  placeholder: 'Choose a cost centre',
  helperText: 'Charges post to this budget line.',
  error: 'This cost centre is closed for 2026.',
}

export const notifyApprovers = { label: 'Notify approvers' }

export const paymentTerms = {
  groupLabel: 'Payment terms',
  options: [
    { value: 'net-15', label: 'Net 15 terms' },
    { value: 'net-30', label: 'Net 30 terms' },
    { value: 'net-60', label: 'Net 60 terms' },
  ],
}

export const autoApprove = { label: 'Auto-approve' }

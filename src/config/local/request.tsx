export const iReqStatusDefinition: any = {
    "0": "Draft",
    "1": "Planning",
    "2": "Background Processing",
    "3": "TO Created",
    "4": "Consolidation",
    "5": "Transferring",
    "6": "Confirming in Background Processing",
    "7": "Confirmed in SAP",
    "8": "Completed",
    "9": "Cancelled by User",
    "10": "Shortage",
    "11": "Force-Closed",
    "12": "User Confirmation",
    "13": "Incoming Quality Check",
    "14": "Confirmed IQC",
    "15": "Offline Queue for Background Processing",
    "16": "Offline Queue for Confirming in Background Processing",
    "17": "Debugging Background Processing",
    "18": "Debugging Confirmation in Background Processing",
    "19": "CPI Request Failed",
    "20": "Partial Complete",
    "21": "Rejected by Quality",
    "22" : "Backflush Confirmed",
    "23" : "Shipment",
    "24" :"Shipping Confirmed"
};
export const iReqStatusAction = {
    "0": "Detail",
    "1": "Continue",
    "2": "Check Processing",
    "3": "Detail",
    "4": "Detail",
    "5": "Detail",
    "6": "Check Processing",
    "7": "Detail",
    "8": "Detail",
    "9": "Detail",
    "10": "Detail",
    "11": "Detail",
    "12": "Detail",
    "13": "Detail",
    "14": "Detail",
    "15": "Check Processing",
    "16": "Check Processing",
    "17": "Check Processing",
    "18": "Check Processing",
    "19": "Error Processing",
    "20": "Error Processing",
    "21": "Rejected"
};

export const floor = [
    { value: '1', label: 'First Floor', iReqTypeID: 18 },
    { value: '2', label: 'Second Floor', iReqTypeID: 22 },
    { value: '3', label: 'Third Floor', iReqTypeID: 23 },
    { value: '4', label: 'PCBA', iReqTypeID: 24 },
];
export const floorWire = [
    { value: '1', label: 'First Floor', iReqTypeID: 35 },
    { value: '2', label: 'Second Floor', iReqTypeID: 36 },
    { value: '3', label: 'Third Floor', iReqTypeID: 37 } 
];
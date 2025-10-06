"use client";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import DropzoneComponent from "@/components/form/form-elements/DropZone";
import { GlobalContext } from "@/context/GlobalContext";
import { fileDownload, getHeader, getUnID, httpPost, httpPostFile } from "@/lib/api/base";
import { excelToJSON, fileToBuffer } from "@/lib/utils/excel";
import { useContext, useEffect, useState } from "@/lib/utils/main";

export default function UploadStock() {
  const {header, user, loading} = useContext(GlobalContext);
  const [loadingState, setLoadingState] = loading;
  const [userData, setUserData] = user;

  const handleUpload = async (files: File[]) => {
    try {
      let sUnID = getUnID();
      setLoadingState(true);
      let buffer = await fileToBuffer(files[0]);
      let result = excelToJSON(buffer, "buffer");
      console.log({result});

      // result = result.map((item: any) => ({
      //   sBatch: sUnID,
      //   iModifyBy: userData.profile.iUserID,
      // }))
      // console.log({result});



      // await httpPost(getHeader("16", "74", "2"), {
      //   totalItems: result.length,
      //   items: result
      // }).then((res:any) => {
      //   console.log({res});
      // });

      setLoadingState(false);
      
    } catch (err) {
      console.error("Error uploading:", err);
    }
  };

  const handleDownload = () =>{
    fileDownload(getHeader("16", "19", "121"), 'template','stock SAP.xlsx');
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="Upload Stock SAP" />
      <DropzoneComponent 
      hasFormat={true} 
      onDownload={handleDownload}
      onUpload={handleUpload}
      />
    </div>
  );
}

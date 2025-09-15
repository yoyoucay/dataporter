
'use client';
import {sortBy,memoize} from 'lodash';
import React, { useEffect, useState,  useContext,Suspense,useRef,useMemo } from 'react';
import { useRouter,useSearchParams,usePathname  } from 'next/navigation';
import { useDebounce, useDebouncedCallback } from "use-debounce";
import Cookies from 'js-cookie';
import JsBarcode from 'jsbarcode';
import { AppProgressBar as ProgressBar } from 'next-nprogress-bar';
import type { Metadata } from 'next'
const onEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "Enter") {
    const form = e.currentTarget.closest("form") as HTMLFormElement;
    const submitButton = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    submitButton.click();
  }
};
export {
  JsBarcode,
  useMemo,sortBy,
  memoize,React,useEffect,useState,
  useContext,Suspense,useRouter,useDebounce,useRef,
  useSearchParams,usePathname,Cookies,ProgressBar, useDebouncedCallback, Metadata,onEnter
}

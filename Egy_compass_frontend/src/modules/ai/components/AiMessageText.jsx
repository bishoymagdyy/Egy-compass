"use client";

import React from "react";

export default function AiMessageText({ content }) {
  if (!content) return null;

  const renderInline = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold text-on-surface">{part.slice(2, -2)}</strong>;
      }
      const italicParts = part.split(/(\*[^*]+\*)/g);
      return italicParts.map((ip, j) => {
        if (ip.startsWith("*") && ip.endsWith("*") && ip.length > 2) {
          return <em key={`${i}-${j}`} className="italic">{ip.slice(1, -1)}</em>;
        }
        return ip;
      });
    });
  };

  const lines = content.split("\n");
  const elements = [];
  
  let currentListType = null;
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0 && currentListType) {
      if (currentListType === "ul") {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 my-2 pl-2">
            {listItems.map((item, i) => (
              <li key={i} className="text-sm leading-relaxed">{renderInline(item)}</li>
            ))}
          </ul>
        );
      } else if (currentListType === "ol") {
        elements.push(
          <ol key={`ol-${elements.length}`} className="list-decimal list-inside space-y-1 my-2 pl-2">
            {listItems.map((item, i) => (
              <li key={i} className="text-sm leading-relaxed">{renderInline(item)}</li>
            ))}
          </ol>
        );
      }
      listItems = [];
      currentListType = null;
    }
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    
    const headerMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);

    if (ulMatch) {
      if (currentListType === "ol") flushList();
      currentListType = "ul";
      listItems.push(ulMatch[1]);
    } else if (olMatch) {
      if (currentListType === "ul") flushList();
      currentListType = "ol";
      listItems.push(olMatch[1]);
    } else {
      flushList();
      
      if (trimmed === "") {
        elements.push(<div key={`space-${i}`} className="h-2" />);
      } else if (headerMatch) {
        const content = renderInline(headerMatch[2]);
        elements.push(
          <div key={`h-${i}`} className="mt-4 mb-2">
             <span className="font-bold text-base text-primary">{content}</span>
          </div>
        );
      } else {
        elements.push(
          <p key={`p-${i}`} className="text-sm leading-relaxed my-1">
            {renderInline(trimmed)}
          </p>
        );
      }
    }
  });
  flushList();
  
  return <>{elements}</>;
}

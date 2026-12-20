import React, { useEffect } from "react";
import "./MessageBox.css";
import { isElement } from "lodash";
import { FcInfo } from "react-icons/fc";
import { PiWarningFill } from "react-icons/pi";
import { VscError } from "react-icons/vsc";
import { HiQuestionMarkCircle } from "react-icons/hi";

const MsgBox = ({ data, onClose, isDesktop, options }) => {
  // console.log("msgbox", data, options?.Desktop);
  const { Caption, Text, Style, Btns } = data?.Properties;
  // console.log({ Caption, Text, Style, Btns, isDesktop });
  // ⎕WC takes Style in any case ('INFO', 'Info', 'info')
  const style = String(Style ?? "").toLowerCase();
  const Icon = () => {
    switch (style) {
      case "info":
        return <FcInfo className="icon info-icon" />;
      case "query":
        return <HiQuestionMarkCircle className="icon question-icon" />;
      case "warn":
        return <PiWarningFill className="icon warning-icon"  />;
      case "error":
        return <VscError className="icon error-icon" />;
      default:
        return "";
    }
  };


  let renderCheck = options.Desktop === 1 ? false : true

  // In Desktop mode a MsgBox is a window of its own, with no header of its own
  // drawn: its Caption is the window's title, as a Form's is
  useEffect(() => {
    if (!renderCheck && typeof Caption === "string" && Caption.length) document.title = Caption;
  }, [Caption, renderCheck]);
  
  // let renderCheck = true
  return (
    <div className="msgbox-overlay">
      <div className={`msgbox-container ${renderCheck? 'with-border': ''}`}>
        {renderCheck && <div className= "msgbox-header with-border">{Caption}</div>}
        <div className="msgbox-body">
          {style && style !== "msg" && (
            <Icon/>
          )}
          {/* A nested Text is one line per item, as in ⎕WC; so is text with line breaks */}
          <span style={{ whiteSpace: "pre-line" }}>
            {Array.isArray(Text) ? Text.join("\n") : Text}
          </span>
        </div>
        <div className={`msgbox-footer with-border`}>
          {Array.isArray(Btns) ? (
            Btns.map((btn, index) => (
              <button
                key={index}
                className="rounded-button "
                onClick={() => onClose(`MsgBtn${index + 1}`, data?.ID)}
              >
                {btn === "OK" ? "OK": btn.charAt(0).toUpperCase() + btn.slice(1).toLowerCase()}
              </button>
            ))
          ) : (
            <button
              className="rounded-button"
              onClick={() => onClose("MsgBtn1", data?.ID)}
            >
              {Btns}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MsgBox;

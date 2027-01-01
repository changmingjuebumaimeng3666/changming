(function(){'use strict';function _mergeNamespaces(n, m){m.forEach(function(e){e&&typeof e!=='string'&&!Array.isArray(e)&&Object.keys(e).forEach(function(k){if(k!=='default'&&!(k in n)){var d=Object.getOwnPropertyDescriptor(e,k);Object.defineProperty(n,k,d.get?d:{enumerable:true,get:function(){return e[k]}});}})});return Object.freeze(n);}function getDefaultExportFromCjs (x) {
	return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, 'default') ? x['default'] : x;
}var react = {exports: {}};var react_production_min = {};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

var hasRequiredReact_production_min;

function requireReact_production_min () {
	if (hasRequiredReact_production_min) return react_production_min;
	hasRequiredReact_production_min = 1;
var l=Symbol.for("react.element"),n=Symbol.for("react.portal"),p=Symbol.for("react.fragment"),q=Symbol.for("react.strict_mode"),r=Symbol.for("react.profiler"),t=Symbol.for("react.provider"),u=Symbol.for("react.context"),v=Symbol.for("react.forward_ref"),w=Symbol.for("react.suspense"),x=Symbol.for("react.memo"),y=Symbol.for("react.lazy"),z=Symbol.iterator;function A(a){if(null===a||"object"!==typeof a)return null;a=z&&a[z]||a["@@iterator"];return "function"===typeof a?a:null}
	var B={isMounted:function(){return  false},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},C=Object.assign,D={};function E(a,b,e){this.props=a;this.context=b;this.refs=D;this.updater=e||B;}E.prototype.isReactComponent={};
	E.prototype.setState=function(a,b){if("object"!==typeof a&&"function"!==typeof a&&null!=a)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,a,b,"setState");};E.prototype.forceUpdate=function(a){this.updater.enqueueForceUpdate(this,a,"forceUpdate");};function F(){}F.prototype=E.prototype;function G(a,b,e){this.props=a;this.context=b;this.refs=D;this.updater=e||B;}var H=G.prototype=new F;
	H.constructor=G;C(H,E.prototype);H.isPureReactComponent=true;var I=Array.isArray,J=Object.prototype.hasOwnProperty,K={current:null},L={key:true,ref:true,__self:true,__source:true};
	function M(a,b,e){var d,c={},k=null,h=null;if(null!=b)for(d in void 0!==b.ref&&(h=b.ref),void 0!==b.key&&(k=""+b.key),b)J.call(b,d)&&!L.hasOwnProperty(d)&&(c[d]=b[d]);var g=arguments.length-2;if(1===g)c.children=e;else if(1<g){for(var f=Array(g),m=0;m<g;m++)f[m]=arguments[m+2];c.children=f;}if(a&&a.defaultProps)for(d in g=a.defaultProps,g) void 0===c[d]&&(c[d]=g[d]);return {$$typeof:l,type:a,key:k,ref:h,props:c,_owner:K.current}}
	function N(a,b){return {$$typeof:l,type:a.type,key:b,ref:a.ref,props:a.props,_owner:a._owner}}function O(a){return "object"===typeof a&&null!==a&&a.$$typeof===l}function escape(a){var b={"=":"=0",":":"=2"};return "$"+a.replace(/[=:]/g,function(a){return b[a]})}var P=/\/+/g;function Q(a,b){return "object"===typeof a&&null!==a&&null!=a.key?escape(""+a.key):b.toString(36)}
	function R(a,b,e,d,c){var k=typeof a;if("undefined"===k||"boolean"===k)a=null;var h=false;if(null===a)h=true;else switch(k){case "string":case "number":h=true;break;case "object":switch(a.$$typeof){case l:case n:h=true;}}if(h)return h=a,c=c(h),a=""===d?"."+Q(h,0):d,I(c)?(e="",null!=a&&(e=a.replace(P,"$&/")+"/"),R(c,b,e,"",function(a){return a})):null!=c&&(O(c)&&(c=N(c,e+(!c.key||h&&h.key===c.key?"":(""+c.key).replace(P,"$&/")+"/")+a)),b.push(c)),1;h=0;d=""===d?".":d+":";if(I(a))for(var g=0;g<a.length;g++){k=
	a[g];var f=d+Q(k,g);h+=R(k,b,e,f,c);}else if(f=A(a),"function"===typeof f)for(a=f.call(a),g=0;!(k=a.next()).done;)k=k.value,f=d+Q(k,g++),h+=R(k,b,e,f,c);else if("object"===k)throw b=String(a),Error("Objects are not valid as a React child (found: "+("[object Object]"===b?"object with keys {"+Object.keys(a).join(", ")+"}":b)+"). If you meant to render a collection of children, use an array instead.");return h}
	function S(a,b,e){if(null==a)return a;var d=[],c=0;R(a,d,"","",function(a){return b.call(e,a,c++)});return d}function T(a){if(-1===a._status){var b=a._result;b=b();b.then(function(b){if(0===a._status||-1===a._status)a._status=1,a._result=b;},function(b){if(0===a._status||-1===a._status)a._status=2,a._result=b;});-1===a._status&&(a._status=0,a._result=b);}if(1===a._status)return a._result.default;throw a._result;}
	var U={current:null},V={transition:null},W={ReactCurrentDispatcher:U,ReactCurrentBatchConfig:V,ReactCurrentOwner:K};function X(){throw Error("act(...) is not supported in production builds of React.");}
	react_production_min.Children={map:S,forEach:function(a,b,e){S(a,function(){b.apply(this,arguments);},e);},count:function(a){var b=0;S(a,function(){b++;});return b},toArray:function(a){return S(a,function(a){return a})||[]},only:function(a){if(!O(a))throw Error("React.Children.only expected to receive a single React element child.");return a}};react_production_min.Component=E;react_production_min.Fragment=p;react_production_min.Profiler=r;react_production_min.PureComponent=G;react_production_min.StrictMode=q;react_production_min.Suspense=w;
	react_production_min.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=W;react_production_min.act=X;
	react_production_min.cloneElement=function(a,b,e){if(null===a||void 0===a)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+a+".");var d=C({},a.props),c=a.key,k=a.ref,h=a._owner;if(null!=b){ void 0!==b.ref&&(k=b.ref,h=K.current);void 0!==b.key&&(c=""+b.key);if(a.type&&a.type.defaultProps)var g=a.type.defaultProps;for(f in b)J.call(b,f)&&!L.hasOwnProperty(f)&&(d[f]=void 0===b[f]&&void 0!==g?g[f]:b[f]);}var f=arguments.length-2;if(1===f)d.children=e;else if(1<f){g=Array(f);
	for(var m=0;m<f;m++)g[m]=arguments[m+2];d.children=g;}return {$$typeof:l,type:a.type,key:c,ref:k,props:d,_owner:h}};react_production_min.createContext=function(a){a={$$typeof:u,_currentValue:a,_currentValue2:a,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null};a.Provider={$$typeof:t,_context:a};return a.Consumer=a};react_production_min.createElement=M;react_production_min.createFactory=function(a){var b=M.bind(null,a);b.type=a;return b};react_production_min.createRef=function(){return {current:null}};
	react_production_min.forwardRef=function(a){return {$$typeof:v,render:a}};react_production_min.isValidElement=O;react_production_min.lazy=function(a){return {$$typeof:y,_payload:{_status:-1,_result:a},_init:T}};react_production_min.memo=function(a,b){return {$$typeof:x,type:a,compare:void 0===b?null:b}};react_production_min.startTransition=function(a){var b=V.transition;V.transition={};try{a();}finally{V.transition=b;}};react_production_min.unstable_act=X;react_production_min.useCallback=function(a,b){return U.current.useCallback(a,b)};react_production_min.useContext=function(a){return U.current.useContext(a)};
	react_production_min.useDebugValue=function(){};react_production_min.useDeferredValue=function(a){return U.current.useDeferredValue(a)};react_production_min.useEffect=function(a,b){return U.current.useEffect(a,b)};react_production_min.useId=function(){return U.current.useId()};react_production_min.useImperativeHandle=function(a,b,e){return U.current.useImperativeHandle(a,b,e)};react_production_min.useInsertionEffect=function(a,b){return U.current.useInsertionEffect(a,b)};react_production_min.useLayoutEffect=function(a,b){return U.current.useLayoutEffect(a,b)};
	react_production_min.useMemo=function(a,b){return U.current.useMemo(a,b)};react_production_min.useReducer=function(a,b,e){return U.current.useReducer(a,b,e)};react_production_min.useRef=function(a){return U.current.useRef(a)};react_production_min.useState=function(a){return U.current.useState(a)};react_production_min.useSyncExternalStore=function(a,b,e){return U.current.useSyncExternalStore(a,b,e)};react_production_min.useTransition=function(){return U.current.useTransition()};react_production_min.version="18.3.1";
	return react_production_min;
}var hasRequiredReact;

function requireReact () {
	if (hasRequiredReact) return react.exports;
	hasRequiredReact = 1;

	{
	  react.exports = requireReact_production_min();
	}
	return react.exports;
}var reactExports = requireReact();
var React = /*@__PURE__*/getDefaultExportFromCjs(reactExports);var React本体=/*#__PURE__*/_mergeNamespaces({__proto__:null,default:React},[reactExports]);var client = {};var reactDom = {exports: {}};var reactDom_production_min = {};var scheduler = {exports: {}};var scheduler_production_min = {};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

var hasRequiredScheduler_production_min;

function requireScheduler_production_min () {
	if (hasRequiredScheduler_production_min) return scheduler_production_min;
	hasRequiredScheduler_production_min = 1;
	(function (exports) {
function f(a,b){var c=a.length;a.push(b);a:for(;0<c;){var d=c-1>>>1,e=a[d];if(0<g(e,b))a[d]=b,a[c]=e,c=d;else break a}}function h(a){return 0===a.length?null:a[0]}function k(a){if(0===a.length)return null;var b=a[0],c=a.pop();if(c!==b){a[0]=c;a:for(var d=0,e=a.length,w=e>>>1;d<w;){var m=2*(d+1)-1,C=a[m],n=m+1,x=a[n];if(0>g(C,c))n<e&&0>g(x,C)?(a[d]=x,a[n]=c,d=n):(a[d]=C,a[m]=c,d=m);else if(n<e&&0>g(x,c))a[d]=x,a[n]=c,d=n;else break a}}return b}
		function g(a,b){var c=a.sortIndex-b.sortIndex;return 0!==c?c:a.id-b.id}if("object"===typeof performance&&"function"===typeof performance.now){var l=performance;exports.unstable_now=function(){return l.now()};}else {var p=Date,q=p.now();exports.unstable_now=function(){return p.now()-q};}var r=[],t=[],u=1,v=null,y=3,z=false,A=false,B=false,D="function"===typeof setTimeout?setTimeout:null,E="function"===typeof clearTimeout?clearTimeout:null,F="undefined"!==typeof setImmediate?setImmediate:null;
		"undefined"!==typeof navigator&&void 0!==navigator.scheduling&&void 0!==navigator.scheduling.isInputPending&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function G(a){for(var b=h(t);null!==b;){if(null===b.callback)k(t);else if(b.startTime<=a)k(t),b.sortIndex=b.expirationTime,f(r,b);else break;b=h(t);}}function H(a){B=false;G(a);if(!A)if(null!==h(r))A=true,I(J);else {var b=h(t);null!==b&&K(H,b.startTime-a);}}
		function J(a,b){A=false;B&&(B=false,E(L),L=-1);z=true;var c=y;try{G(b);for(v=h(r);null!==v&&(!(v.expirationTime>b)||a&&!M());){var d=v.callback;if("function"===typeof d){v.callback=null;y=v.priorityLevel;var e=d(v.expirationTime<=b);b=exports.unstable_now();"function"===typeof e?v.callback=e:v===h(r)&&k(r);G(b);}else k(r);v=h(r);}if(null!==v)var w=!0;else {var m=h(t);null!==m&&K(H,m.startTime-b);w=!1;}return w}finally{v=null,y=c,z=false;}}var N=false,O=null,L=-1,P=5,Q=-1;
		function M(){return exports.unstable_now()-Q<P?false:true}function R(){if(null!==O){var a=exports.unstable_now();Q=a;var b=true;try{b=O(!0,a);}finally{b?S():(N=false,O=null);}}else N=false;}var S;if("function"===typeof F)S=function(){F(R);};else if("undefined"!==typeof MessageChannel){var T=new MessageChannel,U=T.port2;T.port1.onmessage=R;S=function(){U.postMessage(null);};}else S=function(){D(R,0);};function I(a){O=a;N||(N=true,S());}function K(a,b){L=D(function(){a(exports.unstable_now());},b);}
		exports.unstable_IdlePriority=5;exports.unstable_ImmediatePriority=1;exports.unstable_LowPriority=4;exports.unstable_NormalPriority=3;exports.unstable_Profiling=null;exports.unstable_UserBlockingPriority=2;exports.unstable_cancelCallback=function(a){a.callback=null;};exports.unstable_continueExecution=function(){A||z||(A=true,I(J));};
		exports.unstable_forceFrameRate=function(a){0>a||125<a?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):P=0<a?Math.floor(1E3/a):5;};exports.unstable_getCurrentPriorityLevel=function(){return y};exports.unstable_getFirstCallbackNode=function(){return h(r)};exports.unstable_next=function(a){switch(y){case 1:case 2:case 3:var b=3;break;default:b=y;}var c=y;y=b;try{return a()}finally{y=c;}};exports.unstable_pauseExecution=function(){};
		exports.unstable_requestPaint=function(){};exports.unstable_runWithPriority=function(a,b){switch(a){case 1:case 2:case 3:case 4:case 5:break;default:a=3;}var c=y;y=a;try{return b()}finally{y=c;}};
		exports.unstable_scheduleCallback=function(a,b,c){var d=exports.unstable_now();"object"===typeof c&&null!==c?(c=c.delay,c="number"===typeof c&&0<c?d+c:d):c=d;switch(a){case 1:var e=-1;break;case 2:e=250;break;case 5:e=1073741823;break;case 4:e=1E4;break;default:e=5E3;}e=c+e;a={id:u++,callback:b,priorityLevel:a,startTime:c,expirationTime:e,sortIndex:-1};c>d?(a.sortIndex=c,f(t,a),null===h(r)&&a===h(t)&&(B?(E(L),L=-1):B=true,K(H,c-d))):(a.sortIndex=e,f(r,a),A||z||(A=true,I(J)));return a};
		exports.unstable_shouldYield=M;exports.unstable_wrapCallback=function(a){var b=y;return function(){var c=y;y=b;try{return a.apply(this,arguments)}finally{y=c;}}}; 
	} (scheduler_production_min));
	return scheduler_production_min;
}var hasRequiredScheduler;

function requireScheduler () {
	if (hasRequiredScheduler) return scheduler.exports;
	hasRequiredScheduler = 1;

	{
	  scheduler.exports = requireScheduler_production_min();
	}
	return scheduler.exports;
}/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

var hasRequiredReactDom_production_min;

function requireReactDom_production_min () {
	if (hasRequiredReactDom_production_min) return reactDom_production_min;
	hasRequiredReactDom_production_min = 1;
var aa=requireReact(),ca=requireScheduler();function p(a){for(var b="https://reactjs.org/docs/error-decoder.html?invariant="+a,c=1;c<arguments.length;c++)b+="&args[]="+encodeURIComponent(arguments[c]);return "Minified React error #"+a+"; visit "+b+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var da=new Set,ea={};function fa(a,b){ha(a,b);ha(a+"Capture",b);}
	function ha(a,b){ea[a]=b;for(a=0;a<b.length;a++)da.add(b[a]);}
	var ia=!("undefined"===typeof window||"undefined"===typeof window.document||"undefined"===typeof window.document.createElement),ja=Object.prototype.hasOwnProperty,ka=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,la=
	{},ma={};function oa(a){if(ja.call(ma,a))return  true;if(ja.call(la,a))return  false;if(ka.test(a))return ma[a]=true;la[a]=true;return  false}function pa(a,b,c,d){if(null!==c&&0===c.type)return  false;switch(typeof b){case "function":case "symbol":return  true;case "boolean":if(d)return  false;if(null!==c)return !c.acceptsBooleans;a=a.toLowerCase().slice(0,5);return "data-"!==a&&"aria-"!==a;default:return  false}}
	function qa(a,b,c,d){if(null===b||"undefined"===typeof b||pa(a,b,c,d))return  true;if(d)return  false;if(null!==c)switch(c.type){case 3:return !b;case 4:return  false===b;case 5:return isNaN(b);case 6:return isNaN(b)||1>b}return  false}function v(a,b,c,d,e,f,g){this.acceptsBooleans=2===b||3===b||4===b;this.attributeName=d;this.attributeNamespace=e;this.mustUseProperty=c;this.propertyName=a;this.type=b;this.sanitizeURL=f;this.removeEmptyString=g;}var z={};
	"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(a){z[a]=new v(a,0,false,a,null,false,false);});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(a){var b=a[0];z[b]=new v(b,1,false,a[1],null,false,false);});["contentEditable","draggable","spellCheck","value"].forEach(function(a){z[a]=new v(a,2,false,a.toLowerCase(),null,false,false);});
	["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(a){z[a]=new v(a,2,false,a,null,false,false);});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(a){z[a]=new v(a,3,false,a.toLowerCase(),null,false,false);});
	["checked","multiple","muted","selected"].forEach(function(a){z[a]=new v(a,3,true,a,null,false,false);});["capture","download"].forEach(function(a){z[a]=new v(a,4,false,a,null,false,false);});["cols","rows","size","span"].forEach(function(a){z[a]=new v(a,6,false,a,null,false,false);});["rowSpan","start"].forEach(function(a){z[a]=new v(a,5,false,a.toLowerCase(),null,false,false);});var ra=/[\-:]([a-z])/g;function sa(a){return a[1].toUpperCase()}
	"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(a){var b=a.replace(ra,
	sa);z[b]=new v(b,1,false,a,null,false,false);});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(a){var b=a.replace(ra,sa);z[b]=new v(b,1,false,a,"http://www.w3.org/1999/xlink",false,false);});["xml:base","xml:lang","xml:space"].forEach(function(a){var b=a.replace(ra,sa);z[b]=new v(b,1,false,a,"http://www.w3.org/XML/1998/namespace",false,false);});["tabIndex","crossOrigin"].forEach(function(a){z[a]=new v(a,1,false,a.toLowerCase(),null,false,false);});
	z.xlinkHref=new v("xlinkHref",1,false,"xlink:href","http://www.w3.org/1999/xlink",true,false);["src","href","action","formAction"].forEach(function(a){z[a]=new v(a,1,false,a.toLowerCase(),null,true,true);});
	function ta(a,b,c,d){var e=z.hasOwnProperty(b)?z[b]:null;if(null!==e?0!==e.type:d||!(2<b.length)||"o"!==b[0]&&"O"!==b[0]||"n"!==b[1]&&"N"!==b[1])qa(b,c,e,d)&&(c=null),d||null===e?oa(b)&&(null===c?a.removeAttribute(b):a.setAttribute(b,""+c)):e.mustUseProperty?a[e.propertyName]=null===c?3===e.type?false:"":c:(b=e.attributeName,d=e.attributeNamespace,null===c?a.removeAttribute(b):(e=e.type,c=3===e||4===e&&true===c?"":""+c,d?a.setAttributeNS(d,b,c):a.setAttribute(b,c)));}
	var ua=aa.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,va=Symbol.for("react.element"),wa=Symbol.for("react.portal"),ya=Symbol.for("react.fragment"),za=Symbol.for("react.strict_mode"),Aa=Symbol.for("react.profiler"),Ba=Symbol.for("react.provider"),Ca=Symbol.for("react.context"),Da=Symbol.for("react.forward_ref"),Ea=Symbol.for("react.suspense"),Fa=Symbol.for("react.suspense_list"),Ga=Symbol.for("react.memo"),Ha=Symbol.for("react.lazy");	var Ia=Symbol.for("react.offscreen");var Ja=Symbol.iterator;function Ka(a){if(null===a||"object"!==typeof a)return null;a=Ja&&a[Ja]||a["@@iterator"];return "function"===typeof a?a:null}var A=Object.assign,La;function Ma(a){if(void 0===La)try{throw Error();}catch(c){var b=c.stack.trim().match(/\n( *(at )?)/);La=b&&b[1]||"";}return "\n"+La+a}var Na=false;
	function Oa(a,b){if(!a||Na)return "";Na=true;var c=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(b)if(b=function(){throw Error();},Object.defineProperty(b.prototype,"props",{set:function(){throw Error();}}),"object"===typeof Reflect&&Reflect.construct){try{Reflect.construct(b,[]);}catch(l){var d=l;}Reflect.construct(a,[],b);}else {try{b.call();}catch(l){d=l;}a.call(b.prototype);}else {try{throw Error();}catch(l){d=l;}a();}}catch(l){if(l&&d&&"string"===typeof l.stack){for(var e=l.stack.split("\n"),
	f=d.stack.split("\n"),g=e.length-1,h=f.length-1;1<=g&&0<=h&&e[g]!==f[h];)h--;for(;1<=g&&0<=h;g--,h--)if(e[g]!==f[h]){if(1!==g||1!==h){do if(g--,h--,0>h||e[g]!==f[h]){var k="\n"+e[g].replace(" at new "," at ");a.displayName&&k.includes("<anonymous>")&&(k=k.replace("<anonymous>",a.displayName));return k}while(1<=g&&0<=h)}break}}}finally{Na=false,Error.prepareStackTrace=c;}return (a=a?a.displayName||a.name:"")?Ma(a):""}
	function Pa(a){switch(a.tag){case 5:return Ma(a.type);case 16:return Ma("Lazy");case 13:return Ma("Suspense");case 19:return Ma("SuspenseList");case 0:case 2:case 15:return a=Oa(a.type,false),a;case 11:return a=Oa(a.type.render,false),a;case 1:return a=Oa(a.type,true),a;default:return ""}}
	function Qa(a){if(null==a)return null;if("function"===typeof a)return a.displayName||a.name||null;if("string"===typeof a)return a;switch(a){case ya:return "Fragment";case wa:return "Portal";case Aa:return "Profiler";case za:return "StrictMode";case Ea:return "Suspense";case Fa:return "SuspenseList"}if("object"===typeof a)switch(a.$$typeof){case Ca:return (a.displayName||"Context")+".Consumer";case Ba:return (a._context.displayName||"Context")+".Provider";case Da:var b=a.render;a=a.displayName;a||(a=b.displayName||
	b.name||"",a=""!==a?"ForwardRef("+a+")":"ForwardRef");return a;case Ga:return b=a.displayName||null,null!==b?b:Qa(a.type)||"Memo";case Ha:b=a._payload;a=a._init;try{return Qa(a(b))}catch(c){}}return null}
	function Ra(a){var b=a.type;switch(a.tag){case 24:return "Cache";case 9:return (b.displayName||"Context")+".Consumer";case 10:return (b._context.displayName||"Context")+".Provider";case 18:return "DehydratedFragment";case 11:return a=b.render,a=a.displayName||a.name||"",b.displayName||(""!==a?"ForwardRef("+a+")":"ForwardRef");case 7:return "Fragment";case 5:return b;case 4:return "Portal";case 3:return "Root";case 6:return "Text";case 16:return Qa(b);case 8:return b===za?"StrictMode":"Mode";case 22:return "Offscreen";
	case 12:return "Profiler";case 21:return "Scope";case 13:return "Suspense";case 19:return "SuspenseList";case 25:return "TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if("function"===typeof b)return b.displayName||b.name||null;if("string"===typeof b)return b}return null}function Sa(a){switch(typeof a){case "boolean":case "number":case "string":case "undefined":return a;case "object":return a;default:return ""}}
	function Ta(a){var b=a.type;return (a=a.nodeName)&&"input"===a.toLowerCase()&&("checkbox"===b||"radio"===b)}
	function Ua(a){var b=Ta(a)?"checked":"value",c=Object.getOwnPropertyDescriptor(a.constructor.prototype,b),d=""+a[b];if(!a.hasOwnProperty(b)&&"undefined"!==typeof c&&"function"===typeof c.get&&"function"===typeof c.set){var e=c.get,f=c.set;Object.defineProperty(a,b,{configurable:true,get:function(){return e.call(this)},set:function(a){d=""+a;f.call(this,a);}});Object.defineProperty(a,b,{enumerable:c.enumerable});return {getValue:function(){return d},setValue:function(a){d=""+a;},stopTracking:function(){a._valueTracker=
	null;delete a[b];}}}}function Va(a){a._valueTracker||(a._valueTracker=Ua(a));}function Wa(a){if(!a)return  false;var b=a._valueTracker;if(!b)return  true;var c=b.getValue();var d="";a&&(d=Ta(a)?a.checked?"true":"false":a.value);a=d;return a!==c?(b.setValue(a),true):false}function Xa(a){a=a||("undefined"!==typeof document?document:void 0);if("undefined"===typeof a)return null;try{return a.activeElement||a.body}catch(b){return a.body}}
	function Ya(a,b){var c=b.checked;return A({},b,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:null!=c?c:a._wrapperState.initialChecked})}function Za(a,b){var c=null==b.defaultValue?"":b.defaultValue,d=null!=b.checked?b.checked:b.defaultChecked;c=Sa(null!=b.value?b.value:c);a._wrapperState={initialChecked:d,initialValue:c,controlled:"checkbox"===b.type||"radio"===b.type?null!=b.checked:null!=b.value};}function ab(a,b){b=b.checked;null!=b&&ta(a,"checked",b,false);}
	function bb(a,b){ab(a,b);var c=Sa(b.value),d=b.type;if(null!=c)if("number"===d){if(0===c&&""===a.value||a.value!=c)a.value=""+c;}else a.value!==""+c&&(a.value=""+c);else if("submit"===d||"reset"===d){a.removeAttribute("value");return}b.hasOwnProperty("value")?cb(a,b.type,c):b.hasOwnProperty("defaultValue")&&cb(a,b.type,Sa(b.defaultValue));null==b.checked&&null!=b.defaultChecked&&(a.defaultChecked=!!b.defaultChecked);}
	function db(a,b,c){if(b.hasOwnProperty("value")||b.hasOwnProperty("defaultValue")){var d=b.type;if(!("submit"!==d&&"reset"!==d||void 0!==b.value&&null!==b.value))return;b=""+a._wrapperState.initialValue;c||b===a.value||(a.value=b);a.defaultValue=b;}c=a.name;""!==c&&(a.name="");a.defaultChecked=!!a._wrapperState.initialChecked;""!==c&&(a.name=c);}
	function cb(a,b,c){if("number"!==b||Xa(a.ownerDocument)!==a)null==c?a.defaultValue=""+a._wrapperState.initialValue:a.defaultValue!==""+c&&(a.defaultValue=""+c);}var eb=Array.isArray;
	function fb(a,b,c,d){a=a.options;if(b){b={};for(var e=0;e<c.length;e++)b["$"+c[e]]=true;for(c=0;c<a.length;c++)e=b.hasOwnProperty("$"+a[c].value),a[c].selected!==e&&(a[c].selected=e),e&&d&&(a[c].defaultSelected=true);}else {c=""+Sa(c);b=null;for(e=0;e<a.length;e++){if(a[e].value===c){a[e].selected=true;d&&(a[e].defaultSelected=true);return}null!==b||a[e].disabled||(b=a[e]);}null!==b&&(b.selected=true);}}
	function gb(a,b){if(null!=b.dangerouslySetInnerHTML)throw Error(p(91));return A({},b,{value:void 0,defaultValue:void 0,children:""+a._wrapperState.initialValue})}function hb(a,b){var c=b.value;if(null==c){c=b.children;b=b.defaultValue;if(null!=c){if(null!=b)throw Error(p(92));if(eb(c)){if(1<c.length)throw Error(p(93));c=c[0];}b=c;}null==b&&(b="");c=b;}a._wrapperState={initialValue:Sa(c)};}
	function ib(a,b){var c=Sa(b.value),d=Sa(b.defaultValue);null!=c&&(c=""+c,c!==a.value&&(a.value=c),null==b.defaultValue&&a.defaultValue!==c&&(a.defaultValue=c));null!=d&&(a.defaultValue=""+d);}function jb(a){var b=a.textContent;b===a._wrapperState.initialValue&&""!==b&&null!==b&&(a.value=b);}function kb(a){switch(a){case "svg":return "http://www.w3.org/2000/svg";case "math":return "http://www.w3.org/1998/Math/MathML";default:return "http://www.w3.org/1999/xhtml"}}
	function lb(a,b){return null==a||"http://www.w3.org/1999/xhtml"===a?kb(b):"http://www.w3.org/2000/svg"===a&&"foreignObject"===b?"http://www.w3.org/1999/xhtml":a}
	var mb,nb=function(a){return "undefined"!==typeof MSApp&&MSApp.execUnsafeLocalFunction?function(b,c,d,e){MSApp.execUnsafeLocalFunction(function(){return a(b,c,d,e)});}:a}(function(a,b){if("http://www.w3.org/2000/svg"!==a.namespaceURI||"innerHTML"in a)a.innerHTML=b;else {mb=mb||document.createElement("div");mb.innerHTML="<svg>"+b.valueOf().toString()+"</svg>";for(b=mb.firstChild;a.firstChild;)a.removeChild(a.firstChild);for(;b.firstChild;)a.appendChild(b.firstChild);}});
	function ob(a,b){if(b){var c=a.firstChild;if(c&&c===a.lastChild&&3===c.nodeType){c.nodeValue=b;return}}a.textContent=b;}
	var pb={animationIterationCount:true,aspectRatio:true,borderImageOutset:true,borderImageSlice:true,borderImageWidth:true,boxFlex:true,boxFlexGroup:true,boxOrdinalGroup:true,columnCount:true,columns:true,flex:true,flexGrow:true,flexPositive:true,flexShrink:true,flexNegative:true,flexOrder:true,gridArea:true,gridRow:true,gridRowEnd:true,gridRowSpan:true,gridRowStart:true,gridColumn:true,gridColumnEnd:true,gridColumnSpan:true,gridColumnStart:true,fontWeight:true,lineClamp:true,lineHeight:true,opacity:true,order:true,orphans:true,tabSize:true,widows:true,zIndex:true,
	zoom:true,fillOpacity:true,floodOpacity:true,stopOpacity:true,strokeDasharray:true,strokeDashoffset:true,strokeMiterlimit:true,strokeOpacity:true,strokeWidth:true},qb=["Webkit","ms","Moz","O"];Object.keys(pb).forEach(function(a){qb.forEach(function(b){b=b+a.charAt(0).toUpperCase()+a.substring(1);pb[b]=pb[a];});});function rb(a,b,c){return null==b||"boolean"===typeof b||""===b?"":c||"number"!==typeof b||0===b||pb.hasOwnProperty(a)&&pb[a]?(""+b).trim():b+"px"}
	function sb(a,b){a=a.style;for(var c in b)if(b.hasOwnProperty(c)){var d=0===c.indexOf("--"),e=rb(c,b[c],d);"float"===c&&(c="cssFloat");d?a.setProperty(c,e):a[c]=e;}}var tb=A({menuitem:true},{area:true,base:true,br:true,col:true,embed:true,hr:true,img:true,input:true,keygen:true,link:true,meta:true,param:true,source:true,track:true,wbr:true});
	function ub(a,b){if(b){if(tb[a]&&(null!=b.children||null!=b.dangerouslySetInnerHTML))throw Error(p(137,a));if(null!=b.dangerouslySetInnerHTML){if(null!=b.children)throw Error(p(60));if("object"!==typeof b.dangerouslySetInnerHTML||!("__html"in b.dangerouslySetInnerHTML))throw Error(p(61));}if(null!=b.style&&"object"!==typeof b.style)throw Error(p(62));}}
	function vb(a,b){if(-1===a.indexOf("-"))return "string"===typeof b.is;switch(a){case "annotation-xml":case "color-profile":case "font-face":case "font-face-src":case "font-face-uri":case "font-face-format":case "font-face-name":case "missing-glyph":return  false;default:return  true}}var wb=null;function xb(a){a=a.target||a.srcElement||window;a.correspondingUseElement&&(a=a.correspondingUseElement);return 3===a.nodeType?a.parentNode:a}var yb=null,zb=null,Ab=null;
	function Bb(a){if(a=Cb(a)){if("function"!==typeof yb)throw Error(p(280));var b=a.stateNode;b&&(b=Db(b),yb(a.stateNode,a.type,b));}}function Eb(a){zb?Ab?Ab.push(a):Ab=[a]:zb=a;}function Fb(){if(zb){var a=zb,b=Ab;Ab=zb=null;Bb(a);if(b)for(a=0;a<b.length;a++)Bb(b[a]);}}function Gb(a,b){return a(b)}function Hb(){}var Ib=false;function Jb(a,b,c){if(Ib)return a(b,c);Ib=true;try{return Gb(a,b,c)}finally{if(Ib=false,null!==zb||null!==Ab)Hb(),Fb();}}
	function Kb(a,b){var c=a.stateNode;if(null===c)return null;var d=Db(c);if(null===d)return null;c=d[b];a:switch(b){case "onClick":case "onClickCapture":case "onDoubleClick":case "onDoubleClickCapture":case "onMouseDown":case "onMouseDownCapture":case "onMouseMove":case "onMouseMoveCapture":case "onMouseUp":case "onMouseUpCapture":case "onMouseEnter":(d=!d.disabled)||(a=a.type,d=!("button"===a||"input"===a||"select"===a||"textarea"===a));a=!d;break a;default:a=false;}if(a)return null;if(c&&"function"!==
	typeof c)throw Error(p(231,b,typeof c));return c}var Lb=false;if(ia)try{var Mb={};Object.defineProperty(Mb,"passive",{get:function(){Lb=!0;}});window.addEventListener("test",Mb,Mb);window.removeEventListener("test",Mb,Mb);}catch(a){Lb=false;}function Nb(a,b,c,d,e,f,g,h,k){var l=Array.prototype.slice.call(arguments,3);try{b.apply(c,l);}catch(m){this.onError(m);}}var Ob=false,Pb=null,Qb=false,Rb=null,Sb={onError:function(a){Ob=true;Pb=a;}};function Tb(a,b,c,d,e,f,g,h,k){Ob=false;Pb=null;Nb.apply(Sb,arguments);}
	function Ub(a,b,c,d,e,f,g,h,k){Tb.apply(this,arguments);if(Ob){if(Ob){var l=Pb;Ob=false;Pb=null;}else throw Error(p(198));Qb||(Qb=true,Rb=l);}}function Vb(a){var b=a,c=a;if(a.alternate)for(;b.return;)b=b.return;else {a=b;do b=a,0!==(b.flags&4098)&&(c=b.return),a=b.return;while(a)}return 3===b.tag?c:null}function Wb(a){if(13===a.tag){var b=a.memoizedState;null===b&&(a=a.alternate,null!==a&&(b=a.memoizedState));if(null!==b)return b.dehydrated}return null}function Xb(a){if(Vb(a)!==a)throw Error(p(188));}
	function Yb(a){var b=a.alternate;if(!b){b=Vb(a);if(null===b)throw Error(p(188));return b!==a?null:a}for(var c=a,d=b;;){var e=c.return;if(null===e)break;var f=e.alternate;if(null===f){d=e.return;if(null!==d){c=d;continue}break}if(e.child===f.child){for(f=e.child;f;){if(f===c)return Xb(e),a;if(f===d)return Xb(e),b;f=f.sibling;}throw Error(p(188));}if(c.return!==d.return)c=e,d=f;else {for(var g=false,h=e.child;h;){if(h===c){g=true;c=e;d=f;break}if(h===d){g=true;d=e;c=f;break}h=h.sibling;}if(!g){for(h=f.child;h;){if(h===
	c){g=true;c=f;d=e;break}if(h===d){g=true;d=f;c=e;break}h=h.sibling;}if(!g)throw Error(p(189));}}if(c.alternate!==d)throw Error(p(190));}if(3!==c.tag)throw Error(p(188));return c.stateNode.current===c?a:b}function Zb(a){a=Yb(a);return null!==a?$b(a):null}function $b(a){if(5===a.tag||6===a.tag)return a;for(a=a.child;null!==a;){var b=$b(a);if(null!==b)return b;a=a.sibling;}return null}
	var ac=ca.unstable_scheduleCallback,bc=ca.unstable_cancelCallback,cc=ca.unstable_shouldYield,dc=ca.unstable_requestPaint,B=ca.unstable_now,ec=ca.unstable_getCurrentPriorityLevel,fc=ca.unstable_ImmediatePriority,gc=ca.unstable_UserBlockingPriority,hc=ca.unstable_NormalPriority,ic=ca.unstable_LowPriority,jc=ca.unstable_IdlePriority,kc=null,lc=null;function mc(a){if(lc&&"function"===typeof lc.onCommitFiberRoot)try{lc.onCommitFiberRoot(kc,a,void 0,128===(a.current.flags&128));}catch(b){}}
	var oc=Math.clz32?Math.clz32:nc,pc=Math.log,qc=Math.LN2;function nc(a){a>>>=0;return 0===a?32:31-(pc(a)/qc|0)|0}var rc=64,sc=4194304;
	function tc(a){switch(a&-a){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return a&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return a&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;
	default:return a}}function uc(a,b){var c=a.pendingLanes;if(0===c)return 0;var d=0,e=a.suspendedLanes,f=a.pingedLanes,g=c&268435455;if(0!==g){var h=g&~e;0!==h?d=tc(h):(f&=g,0!==f&&(d=tc(f)));}else g=c&~e,0!==g?d=tc(g):0!==f&&(d=tc(f));if(0===d)return 0;if(0!==b&&b!==d&&0===(b&e)&&(e=d&-d,f=b&-b,e>=f||16===e&&0!==(f&4194240)))return b;0!==(d&4)&&(d|=c&16);b=a.entangledLanes;if(0!==b)for(a=a.entanglements,b&=d;0<b;)c=31-oc(b),e=1<<c,d|=a[c],b&=~e;return d}
	function vc(a,b){switch(a){case 1:case 2:case 4:return b+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return b+5E3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return  -1;case 134217728:case 268435456:case 536870912:case 1073741824:return  -1;default:return  -1}}
	function wc(a,b){for(var c=a.suspendedLanes,d=a.pingedLanes,e=a.expirationTimes,f=a.pendingLanes;0<f;){var g=31-oc(f),h=1<<g,k=e[g];if(-1===k){if(0===(h&c)||0!==(h&d))e[g]=vc(h,b);}else k<=b&&(a.expiredLanes|=h);f&=~h;}}function xc(a){a=a.pendingLanes&-1073741825;return 0!==a?a:a&1073741824?1073741824:0}function yc(){var a=rc;rc<<=1;0===(rc&4194240)&&(rc=64);return a}function zc(a){for(var b=[],c=0;31>c;c++)b.push(a);return b}
	function Ac(a,b,c){a.pendingLanes|=b;536870912!==b&&(a.suspendedLanes=0,a.pingedLanes=0);a=a.eventTimes;b=31-oc(b);a[b]=c;}function Bc(a,b){var c=a.pendingLanes&~b;a.pendingLanes=b;a.suspendedLanes=0;a.pingedLanes=0;a.expiredLanes&=b;a.mutableReadLanes&=b;a.entangledLanes&=b;b=a.entanglements;var d=a.eventTimes;for(a=a.expirationTimes;0<c;){var e=31-oc(c),f=1<<e;b[e]=0;d[e]=-1;a[e]=-1;c&=~f;}}
	function Cc(a,b){var c=a.entangledLanes|=b;for(a=a.entanglements;c;){var d=31-oc(c),e=1<<d;e&b|a[d]&b&&(a[d]|=b);c&=~e;}}var C=0;function Dc(a){a&=-a;return 1<a?4<a?0!==(a&268435455)?16:536870912:4:1}var Ec,Fc,Gc,Hc,Ic,Jc=false,Kc=[],Lc=null,Mc=null,Nc=null,Oc=new Map,Pc=new Map,Qc=[],Rc="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
	function Sc(a,b){switch(a){case "focusin":case "focusout":Lc=null;break;case "dragenter":case "dragleave":Mc=null;break;case "mouseover":case "mouseout":Nc=null;break;case "pointerover":case "pointerout":Oc.delete(b.pointerId);break;case "gotpointercapture":case "lostpointercapture":Pc.delete(b.pointerId);}}
	function Tc(a,b,c,d,e,f){if(null===a||a.nativeEvent!==f)return a={blockedOn:b,domEventName:c,eventSystemFlags:d,nativeEvent:f,targetContainers:[e]},null!==b&&(b=Cb(b),null!==b&&Fc(b)),a;a.eventSystemFlags|=d;b=a.targetContainers;null!==e&&-1===b.indexOf(e)&&b.push(e);return a}
	function Uc(a,b,c,d,e){switch(b){case "focusin":return Lc=Tc(Lc,a,b,c,d,e),true;case "dragenter":return Mc=Tc(Mc,a,b,c,d,e),true;case "mouseover":return Nc=Tc(Nc,a,b,c,d,e),true;case "pointerover":var f=e.pointerId;Oc.set(f,Tc(Oc.get(f)||null,a,b,c,d,e));return  true;case "gotpointercapture":return f=e.pointerId,Pc.set(f,Tc(Pc.get(f)||null,a,b,c,d,e)),true}return  false}
	function Vc(a){var b=Wc(a.target);if(null!==b){var c=Vb(b);if(null!==c)if(b=c.tag,13===b){if(b=Wb(c),null!==b){a.blockedOn=b;Ic(a.priority,function(){Gc(c);});return}}else if(3===b&&c.stateNode.current.memoizedState.isDehydrated){a.blockedOn=3===c.tag?c.stateNode.containerInfo:null;return}}a.blockedOn=null;}
	function Xc(a){if(null!==a.blockedOn)return  false;for(var b=a.targetContainers;0<b.length;){var c=Yc(a.domEventName,a.eventSystemFlags,b[0],a.nativeEvent);if(null===c){c=a.nativeEvent;var d=new c.constructor(c.type,c);wb=d;c.target.dispatchEvent(d);wb=null;}else return b=Cb(c),null!==b&&Fc(b),a.blockedOn=c,false;b.shift();}return  true}function Zc(a,b,c){Xc(a)&&c.delete(b);}function $c(){Jc=false;null!==Lc&&Xc(Lc)&&(Lc=null);null!==Mc&&Xc(Mc)&&(Mc=null);null!==Nc&&Xc(Nc)&&(Nc=null);Oc.forEach(Zc);Pc.forEach(Zc);}
	function ad(a,b){a.blockedOn===b&&(a.blockedOn=null,Jc||(Jc=true,ca.unstable_scheduleCallback(ca.unstable_NormalPriority,$c)));}
	function bd(a){function b(b){return ad(b,a)}if(0<Kc.length){ad(Kc[0],a);for(var c=1;c<Kc.length;c++){var d=Kc[c];d.blockedOn===a&&(d.blockedOn=null);}}null!==Lc&&ad(Lc,a);null!==Mc&&ad(Mc,a);null!==Nc&&ad(Nc,a);Oc.forEach(b);Pc.forEach(b);for(c=0;c<Qc.length;c++)d=Qc[c],d.blockedOn===a&&(d.blockedOn=null);for(;0<Qc.length&&(c=Qc[0],null===c.blockedOn);)Vc(c),null===c.blockedOn&&Qc.shift();}var cd=ua.ReactCurrentBatchConfig,dd=true;
	function ed(a,b,c,d){var e=C,f=cd.transition;cd.transition=null;try{C=1,fd(a,b,c,d);}finally{C=e,cd.transition=f;}}function gd(a,b,c,d){var e=C,f=cd.transition;cd.transition=null;try{C=4,fd(a,b,c,d);}finally{C=e,cd.transition=f;}}
	function fd(a,b,c,d){if(dd){var e=Yc(a,b,c,d);if(null===e)hd(a,b,d,id,c),Sc(a,d);else if(Uc(e,a,b,c,d))d.stopPropagation();else if(Sc(a,d),b&4&&-1<Rc.indexOf(a)){for(;null!==e;){var f=Cb(e);null!==f&&Ec(f);f=Yc(a,b,c,d);null===f&&hd(a,b,d,id,c);if(f===e)break;e=f;}null!==e&&d.stopPropagation();}else hd(a,b,d,null,c);}}var id=null;
	function Yc(a,b,c,d){id=null;a=xb(d);a=Wc(a);if(null!==a)if(b=Vb(a),null===b)a=null;else if(c=b.tag,13===c){a=Wb(b);if(null!==a)return a;a=null;}else if(3===c){if(b.stateNode.current.memoizedState.isDehydrated)return 3===b.tag?b.stateNode.containerInfo:null;a=null;}else b!==a&&(a=null);id=a;return null}
	function jd(a){switch(a){case "cancel":case "click":case "close":case "contextmenu":case "copy":case "cut":case "auxclick":case "dblclick":case "dragend":case "dragstart":case "drop":case "focusin":case "focusout":case "input":case "invalid":case "keydown":case "keypress":case "keyup":case "mousedown":case "mouseup":case "paste":case "pause":case "play":case "pointercancel":case "pointerdown":case "pointerup":case "ratechange":case "reset":case "resize":case "seeked":case "submit":case "touchcancel":case "touchend":case "touchstart":case "volumechange":case "change":case "selectionchange":case "textInput":case "compositionstart":case "compositionend":case "compositionupdate":case "beforeblur":case "afterblur":case "beforeinput":case "blur":case "fullscreenchange":case "focus":case "hashchange":case "popstate":case "select":case "selectstart":return 1;case "drag":case "dragenter":case "dragexit":case "dragleave":case "dragover":case "mousemove":case "mouseout":case "mouseover":case "pointermove":case "pointerout":case "pointerover":case "scroll":case "toggle":case "touchmove":case "wheel":case "mouseenter":case "mouseleave":case "pointerenter":case "pointerleave":return 4;
	case "message":switch(ec()){case fc:return 1;case gc:return 4;case hc:case ic:return 16;case jc:return 536870912;default:return 16}default:return 16}}var kd=null,ld=null,md=null;function nd(){if(md)return md;var a,b=ld,c=b.length,d,e="value"in kd?kd.value:kd.textContent,f=e.length;for(a=0;a<c&&b[a]===e[a];a++);var g=c-a;for(d=1;d<=g&&b[c-d]===e[f-d];d++);return md=e.slice(a,1<d?1-d:void 0)}
	function od(a){var b=a.keyCode;"charCode"in a?(a=a.charCode,0===a&&13===b&&(a=13)):a=b;10===a&&(a=13);return 32<=a||13===a?a:0}function pd(){return  true}function qd(){return  false}
	function rd(a){function b(b,d,e,f,g){this._reactName=b;this._targetInst=e;this.type=d;this.nativeEvent=f;this.target=g;this.currentTarget=null;for(var c in a)a.hasOwnProperty(c)&&(b=a[c],this[c]=b?b(f):f[c]);this.isDefaultPrevented=(null!=f.defaultPrevented?f.defaultPrevented:false===f.returnValue)?pd:qd;this.isPropagationStopped=qd;return this}A(b.prototype,{preventDefault:function(){this.defaultPrevented=true;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():"unknown"!==typeof a.returnValue&&
	(a.returnValue=false),this.isDefaultPrevented=pd);},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():"unknown"!==typeof a.cancelBubble&&(a.cancelBubble=true),this.isPropagationStopped=pd);},persist:function(){},isPersistent:pd});return b}
	var sd={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(a){return a.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},td=rd(sd),ud=A({},sd,{view:0,detail:0}),vd=rd(ud),wd,xd,yd,Ad=A({},ud,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:zd,button:0,buttons:0,relatedTarget:function(a){return void 0===a.relatedTarget?a.fromElement===a.srcElement?a.toElement:a.fromElement:a.relatedTarget},movementX:function(a){if("movementX"in
	a)return a.movementX;a!==yd&&(yd&&"mousemove"===a.type?(wd=a.screenX-yd.screenX,xd=a.screenY-yd.screenY):xd=wd=0,yd=a);return wd},movementY:function(a){return "movementY"in a?a.movementY:xd}}),Bd=rd(Ad),Cd=A({},Ad,{dataTransfer:0}),Dd=rd(Cd),Ed=A({},ud,{relatedTarget:0}),Fd=rd(Ed),Gd=A({},sd,{animationName:0,elapsedTime:0,pseudoElement:0}),Hd=rd(Gd),Id=A({},sd,{clipboardData:function(a){return "clipboardData"in a?a.clipboardData:window.clipboardData}}),Jd=rd(Id),Kd=A({},sd,{data:0}),Ld=rd(Kd),Md={Esc:"Escape",
	Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Nd={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",
	119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Od={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Pd(a){var b=this.nativeEvent;return b.getModifierState?b.getModifierState(a):(a=Od[a])?!!b[a]:false}function zd(){return Pd}
	var Qd=A({},ud,{key:function(a){if(a.key){var b=Md[a.key]||a.key;if("Unidentified"!==b)return b}return "keypress"===a.type?(a=od(a),13===a?"Enter":String.fromCharCode(a)):"keydown"===a.type||"keyup"===a.type?Nd[a.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:zd,charCode:function(a){return "keypress"===a.type?od(a):0},keyCode:function(a){return "keydown"===a.type||"keyup"===a.type?a.keyCode:0},which:function(a){return "keypress"===
	a.type?od(a):"keydown"===a.type||"keyup"===a.type?a.keyCode:0}}),Rd=rd(Qd),Sd=A({},Ad,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Td=rd(Sd),Ud=A({},ud,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:zd}),Vd=rd(Ud),Wd=A({},sd,{propertyName:0,elapsedTime:0,pseudoElement:0}),Xd=rd(Wd),Yd=A({},Ad,{deltaX:function(a){return "deltaX"in a?a.deltaX:"wheelDeltaX"in a?-a.wheelDeltaX:0},
	deltaY:function(a){return "deltaY"in a?a.deltaY:"wheelDeltaY"in a?-a.wheelDeltaY:"wheelDelta"in a?-a.wheelDelta:0},deltaZ:0,deltaMode:0}),Zd=rd(Yd),$d=[9,13,27,32],ae=ia&&"CompositionEvent"in window,be=null;ia&&"documentMode"in document&&(be=document.documentMode);var ce=ia&&"TextEvent"in window&&!be,de=ia&&(!ae||be&&8<be&&11>=be),ee=String.fromCharCode(32),fe=false;
	function ge(a,b){switch(a){case "keyup":return  -1!==$d.indexOf(b.keyCode);case "keydown":return 229!==b.keyCode;case "keypress":case "mousedown":case "focusout":return  true;default:return  false}}function he(a){a=a.detail;return "object"===typeof a&&"data"in a?a.data:null}var ie=false;function je(a,b){switch(a){case "compositionend":return he(b);case "keypress":if(32!==b.which)return null;fe=true;return ee;case "textInput":return a=b.data,a===ee&&fe?null:a;default:return null}}
	function ke(a,b){if(ie)return "compositionend"===a||!ae&&ge(a,b)?(a=nd(),md=ld=kd=null,ie=false,a):null;switch(a){case "paste":return null;case "keypress":if(!(b.ctrlKey||b.altKey||b.metaKey)||b.ctrlKey&&b.altKey){if(b.char&&1<b.char.length)return b.char;if(b.which)return String.fromCharCode(b.which)}return null;case "compositionend":return de&&"ko"!==b.locale?null:b.data;default:return null}}
	var le={color:true,date:true,datetime:true,"datetime-local":true,email:true,month:true,number:true,password:true,range:true,search:true,tel:true,text:true,time:true,url:true,week:true};function me(a){var b=a&&a.nodeName&&a.nodeName.toLowerCase();return "input"===b?!!le[a.type]:"textarea"===b?true:false}function ne(a,b,c,d){Eb(d);b=oe(b,"onChange");0<b.length&&(c=new td("onChange","change",null,c,d),a.push({event:c,listeners:b}));}var pe=null,qe=null;function re(a){se(a,0);}function te(a){var b=ue(a);if(Wa(b))return a}
	function ve(a,b){if("change"===a)return b}var we=false;if(ia){var xe;if(ia){var ye="oninput"in document;if(!ye){var ze=document.createElement("div");ze.setAttribute("oninput","return;");ye="function"===typeof ze.oninput;}xe=ye;}else xe=false;we=xe&&(!document.documentMode||9<document.documentMode);}function Ae(){pe&&(pe.detachEvent("onpropertychange",Be),qe=pe=null);}function Be(a){if("value"===a.propertyName&&te(qe)){var b=[];ne(b,qe,a,xb(a));Jb(re,b);}}
	function Ce(a,b,c){"focusin"===a?(Ae(),pe=b,qe=c,pe.attachEvent("onpropertychange",Be)):"focusout"===a&&Ae();}function De(a){if("selectionchange"===a||"keyup"===a||"keydown"===a)return te(qe)}function Ee(a,b){if("click"===a)return te(b)}function Fe(a,b){if("input"===a||"change"===a)return te(b)}function Ge(a,b){return a===b&&(0!==a||1/a===1/b)||a!==a&&b!==b}var He="function"===typeof Object.is?Object.is:Ge;
	function Ie(a,b){if(He(a,b))return  true;if("object"!==typeof a||null===a||"object"!==typeof b||null===b)return  false;var c=Object.keys(a),d=Object.keys(b);if(c.length!==d.length)return  false;for(d=0;d<c.length;d++){var e=c[d];if(!ja.call(b,e)||!He(a[e],b[e]))return  false}return  true}function Je(a){for(;a&&a.firstChild;)a=a.firstChild;return a}
	function Ke(a,b){var c=Je(a);a=0;for(var d;c;){if(3===c.nodeType){d=a+c.textContent.length;if(a<=b&&d>=b)return {node:c,offset:b-a};a=d;}a:{for(;c;){if(c.nextSibling){c=c.nextSibling;break a}c=c.parentNode;}c=void 0;}c=Je(c);}}function Le(a,b){return a&&b?a===b?true:a&&3===a.nodeType?false:b&&3===b.nodeType?Le(a,b.parentNode):"contains"in a?a.contains(b):a.compareDocumentPosition?!!(a.compareDocumentPosition(b)&16):false:false}
	function Me(){for(var a=window,b=Xa();b instanceof a.HTMLIFrameElement;){try{var c="string"===typeof b.contentWindow.location.href;}catch(d){c=false;}if(c)a=b.contentWindow;else break;b=Xa(a.document);}return b}function Ne(a){var b=a&&a.nodeName&&a.nodeName.toLowerCase();return b&&("input"===b&&("text"===a.type||"search"===a.type||"tel"===a.type||"url"===a.type||"password"===a.type)||"textarea"===b||"true"===a.contentEditable)}
	function Oe(a){var b=Me(),c=a.focusedElem,d=a.selectionRange;if(b!==c&&c&&c.ownerDocument&&Le(c.ownerDocument.documentElement,c)){if(null!==d&&Ne(c))if(b=d.start,a=d.end,void 0===a&&(a=b),"selectionStart"in c)c.selectionStart=b,c.selectionEnd=Math.min(a,c.value.length);else if(a=(b=c.ownerDocument||document)&&b.defaultView||window,a.getSelection){a=a.getSelection();var e=c.textContent.length,f=Math.min(d.start,e);d=void 0===d.end?f:Math.min(d.end,e);!a.extend&&f>d&&(e=d,d=f,f=e);e=Ke(c,f);var g=Ke(c,
	d);e&&g&&(1!==a.rangeCount||a.anchorNode!==e.node||a.anchorOffset!==e.offset||a.focusNode!==g.node||a.focusOffset!==g.offset)&&(b=b.createRange(),b.setStart(e.node,e.offset),a.removeAllRanges(),f>d?(a.addRange(b),a.extend(g.node,g.offset)):(b.setEnd(g.node,g.offset),a.addRange(b)));}b=[];for(a=c;a=a.parentNode;)1===a.nodeType&&b.push({element:a,left:a.scrollLeft,top:a.scrollTop});"function"===typeof c.focus&&c.focus();for(c=0;c<b.length;c++)a=b[c],a.element.scrollLeft=a.left,a.element.scrollTop=a.top;}}
	var Pe=ia&&"documentMode"in document&&11>=document.documentMode,Qe=null,Re=null,Se=null,Te=false;
	function Ue(a,b,c){var d=c.window===c?c.document:9===c.nodeType?c:c.ownerDocument;Te||null==Qe||Qe!==Xa(d)||(d=Qe,"selectionStart"in d&&Ne(d)?d={start:d.selectionStart,end:d.selectionEnd}:(d=(d.ownerDocument&&d.ownerDocument.defaultView||window).getSelection(),d={anchorNode:d.anchorNode,anchorOffset:d.anchorOffset,focusNode:d.focusNode,focusOffset:d.focusOffset}),Se&&Ie(Se,d)||(Se=d,d=oe(Re,"onSelect"),0<d.length&&(b=new td("onSelect","select",null,b,c),a.push({event:b,listeners:d}),b.target=Qe)));}
	function Ve(a,b){var c={};c[a.toLowerCase()]=b.toLowerCase();c["Webkit"+a]="webkit"+b;c["Moz"+a]="moz"+b;return c}var We={animationend:Ve("Animation","AnimationEnd"),animationiteration:Ve("Animation","AnimationIteration"),animationstart:Ve("Animation","AnimationStart"),transitionend:Ve("Transition","TransitionEnd")},Xe={},Ye={};
	ia&&(Ye=document.createElement("div").style,"AnimationEvent"in window||(delete We.animationend.animation,delete We.animationiteration.animation,delete We.animationstart.animation),"TransitionEvent"in window||delete We.transitionend.transition);function Ze(a){if(Xe[a])return Xe[a];if(!We[a])return a;var b=We[a],c;for(c in b)if(b.hasOwnProperty(c)&&c in Ye)return Xe[a]=b[c];return a}var $e=Ze("animationend"),af=Ze("animationiteration"),bf=Ze("animationstart"),cf=Ze("transitionend"),df=new Map,ef="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	function ff(a,b){df.set(a,b);fa(b,[a]);}for(var gf=0;gf<ef.length;gf++){var hf=ef[gf],jf=hf.toLowerCase(),kf=hf[0].toUpperCase()+hf.slice(1);ff(jf,"on"+kf);}ff($e,"onAnimationEnd");ff(af,"onAnimationIteration");ff(bf,"onAnimationStart");ff("dblclick","onDoubleClick");ff("focusin","onFocus");ff("focusout","onBlur");ff(cf,"onTransitionEnd");ha("onMouseEnter",["mouseout","mouseover"]);ha("onMouseLeave",["mouseout","mouseover"]);ha("onPointerEnter",["pointerout","pointerover"]);
	ha("onPointerLeave",["pointerout","pointerover"]);fa("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));fa("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));fa("onBeforeInput",["compositionend","keypress","textInput","paste"]);fa("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));fa("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));
	fa("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var lf="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),mf=new Set("cancel close invalid load scroll toggle".split(" ").concat(lf));
	function nf(a,b,c){var d=a.type||"unknown-event";a.currentTarget=c;Ub(d,b,void 0,a);a.currentTarget=null;}
	function se(a,b){b=0!==(b&4);for(var c=0;c<a.length;c++){var d=a[c],e=d.event;d=d.listeners;a:{var f=void 0;if(b)for(var g=d.length-1;0<=g;g--){var h=d[g],k=h.instance,l=h.currentTarget;h=h.listener;if(k!==f&&e.isPropagationStopped())break a;nf(e,h,l);f=k;}else for(g=0;g<d.length;g++){h=d[g];k=h.instance;l=h.currentTarget;h=h.listener;if(k!==f&&e.isPropagationStopped())break a;nf(e,h,l);f=k;}}}if(Qb)throw a=Rb,Qb=false,Rb=null,a;}
	function D(a,b){var c=b[of];void 0===c&&(c=b[of]=new Set);var d=a+"__bubble";c.has(d)||(pf(b,a,2,false),c.add(d));}function qf(a,b,c){var d=0;b&&(d|=4);pf(c,a,d,b);}var rf="_reactListening"+Math.random().toString(36).slice(2);function sf(a){if(!a[rf]){a[rf]=true;da.forEach(function(b){"selectionchange"!==b&&(mf.has(b)||qf(b,false,a),qf(b,true,a));});var b=9===a.nodeType?a:a.ownerDocument;null===b||b[rf]||(b[rf]=true,qf("selectionchange",false,b));}}
	function pf(a,b,c,d){switch(jd(b)){case 1:var e=ed;break;case 4:e=gd;break;default:e=fd;}c=e.bind(null,b,c,a);e=void 0;!Lb||"touchstart"!==b&&"touchmove"!==b&&"wheel"!==b||(e=true);d?void 0!==e?a.addEventListener(b,c,{capture:true,passive:e}):a.addEventListener(b,c,true):void 0!==e?a.addEventListener(b,c,{passive:e}):a.addEventListener(b,c,false);}
	function hd(a,b,c,d,e){var f=d;if(0===(b&1)&&0===(b&2)&&null!==d)a:for(;;){if(null===d)return;var g=d.tag;if(3===g||4===g){var h=d.stateNode.containerInfo;if(h===e||8===h.nodeType&&h.parentNode===e)break;if(4===g)for(g=d.return;null!==g;){var k=g.tag;if(3===k||4===k)if(k=g.stateNode.containerInfo,k===e||8===k.nodeType&&k.parentNode===e)return;g=g.return;}for(;null!==h;){g=Wc(h);if(null===g)return;k=g.tag;if(5===k||6===k){d=f=g;continue a}h=h.parentNode;}}d=d.return;}Jb(function(){var d=f,e=xb(c),g=[];
	a:{var h=df.get(a);if(void 0!==h){var k=td,n=a;switch(a){case "keypress":if(0===od(c))break a;case "keydown":case "keyup":k=Rd;break;case "focusin":n="focus";k=Fd;break;case "focusout":n="blur";k=Fd;break;case "beforeblur":case "afterblur":k=Fd;break;case "click":if(2===c.button)break a;case "auxclick":case "dblclick":case "mousedown":case "mousemove":case "mouseup":case "mouseout":case "mouseover":case "contextmenu":k=Bd;break;case "drag":case "dragend":case "dragenter":case "dragexit":case "dragleave":case "dragover":case "dragstart":case "drop":k=
	Dd;break;case "touchcancel":case "touchend":case "touchmove":case "touchstart":k=Vd;break;case $e:case af:case bf:k=Hd;break;case cf:k=Xd;break;case "scroll":k=vd;break;case "wheel":k=Zd;break;case "copy":case "cut":case "paste":k=Jd;break;case "gotpointercapture":case "lostpointercapture":case "pointercancel":case "pointerdown":case "pointermove":case "pointerout":case "pointerover":case "pointerup":k=Td;}var t=0!==(b&4),J=!t&&"scroll"===a,x=t?null!==h?h+"Capture":null:h;t=[];for(var w=d,u;null!==
	w;){u=w;var F=u.stateNode;5===u.tag&&null!==F&&(u=F,null!==x&&(F=Kb(w,x),null!=F&&t.push(tf(w,F,u))));if(J)break;w=w.return;}0<t.length&&(h=new k(h,n,null,c,e),g.push({event:h,listeners:t}));}}if(0===(b&7)){a:{h="mouseover"===a||"pointerover"===a;k="mouseout"===a||"pointerout"===a;if(h&&c!==wb&&(n=c.relatedTarget||c.fromElement)&&(Wc(n)||n[uf]))break a;if(k||h){h=e.window===e?e:(h=e.ownerDocument)?h.defaultView||h.parentWindow:window;if(k){if(n=c.relatedTarget||c.toElement,k=d,n=n?Wc(n):null,null!==
	n&&(J=Vb(n),n!==J||5!==n.tag&&6!==n.tag))n=null;}else k=null,n=d;if(k!==n){t=Bd;F="onMouseLeave";x="onMouseEnter";w="mouse";if("pointerout"===a||"pointerover"===a)t=Td,F="onPointerLeave",x="onPointerEnter",w="pointer";J=null==k?h:ue(k);u=null==n?h:ue(n);h=new t(F,w+"leave",k,c,e);h.target=J;h.relatedTarget=u;F=null;Wc(e)===d&&(t=new t(x,w+"enter",n,c,e),t.target=u,t.relatedTarget=J,F=t);J=F;if(k&&n)b:{t=k;x=n;w=0;for(u=t;u;u=vf(u))w++;u=0;for(F=x;F;F=vf(F))u++;for(;0<w-u;)t=vf(t),w--;for(;0<u-w;)x=
	vf(x),u--;for(;w--;){if(t===x||null!==x&&t===x.alternate)break b;t=vf(t);x=vf(x);}t=null;}else t=null;null!==k&&wf(g,h,k,t,false);null!==n&&null!==J&&wf(g,J,n,t,true);}}}a:{h=d?ue(d):window;k=h.nodeName&&h.nodeName.toLowerCase();if("select"===k||"input"===k&&"file"===h.type)var na=ve;else if(me(h))if(we)na=Fe;else {na=De;var xa=Ce;}else (k=h.nodeName)&&"input"===k.toLowerCase()&&("checkbox"===h.type||"radio"===h.type)&&(na=Ee);if(na&&(na=na(a,d))){ne(g,na,c,e);break a}xa&&xa(a,h,d);"focusout"===a&&(xa=h._wrapperState)&&
	xa.controlled&&"number"===h.type&&cb(h,"number",h.value);}xa=d?ue(d):window;switch(a){case "focusin":if(me(xa)||"true"===xa.contentEditable)Qe=xa,Re=d,Se=null;break;case "focusout":Se=Re=Qe=null;break;case "mousedown":Te=true;break;case "contextmenu":case "mouseup":case "dragend":Te=false;Ue(g,c,e);break;case "selectionchange":if(Pe)break;case "keydown":case "keyup":Ue(g,c,e);}var $a;if(ae)b:{switch(a){case "compositionstart":var ba="onCompositionStart";break b;case "compositionend":ba="onCompositionEnd";
	break b;case "compositionupdate":ba="onCompositionUpdate";break b}ba=void 0;}else ie?ge(a,c)&&(ba="onCompositionEnd"):"keydown"===a&&229===c.keyCode&&(ba="onCompositionStart");ba&&(de&&"ko"!==c.locale&&(ie||"onCompositionStart"!==ba?"onCompositionEnd"===ba&&ie&&($a=nd()):(kd=e,ld="value"in kd?kd.value:kd.textContent,ie=true)),xa=oe(d,ba),0<xa.length&&(ba=new Ld(ba,a,null,c,e),g.push({event:ba,listeners:xa}),$a?ba.data=$a:($a=he(c),null!==$a&&(ba.data=$a))));if($a=ce?je(a,c):ke(a,c))d=oe(d,"onBeforeInput"),
	0<d.length&&(e=new Ld("onBeforeInput","beforeinput",null,c,e),g.push({event:e,listeners:d}),e.data=$a);}se(g,b);});}function tf(a,b,c){return {instance:a,listener:b,currentTarget:c}}function oe(a,b){for(var c=b+"Capture",d=[];null!==a;){var e=a,f=e.stateNode;5===e.tag&&null!==f&&(e=f,f=Kb(a,c),null!=f&&d.unshift(tf(a,f,e)),f=Kb(a,b),null!=f&&d.push(tf(a,f,e)));a=a.return;}return d}function vf(a){if(null===a)return null;do a=a.return;while(a&&5!==a.tag);return a?a:null}
	function wf(a,b,c,d,e){for(var f=b._reactName,g=[];null!==c&&c!==d;){var h=c,k=h.alternate,l=h.stateNode;if(null!==k&&k===d)break;5===h.tag&&null!==l&&(h=l,e?(k=Kb(c,f),null!=k&&g.unshift(tf(c,k,h))):e||(k=Kb(c,f),null!=k&&g.push(tf(c,k,h))));c=c.return;}0!==g.length&&a.push({event:b,listeners:g});}var xf=/\r\n?/g,yf=/\u0000|\uFFFD/g;function zf(a){return ("string"===typeof a?a:""+a).replace(xf,"\n").replace(yf,"")}function Af(a,b,c){b=zf(b);if(zf(a)!==b&&c)throw Error(p(425));}function Bf(){}
	var Cf=null,Df=null;function Ef(a,b){return "textarea"===a||"noscript"===a||"string"===typeof b.children||"number"===typeof b.children||"object"===typeof b.dangerouslySetInnerHTML&&null!==b.dangerouslySetInnerHTML&&null!=b.dangerouslySetInnerHTML.__html}
	var Ff="function"===typeof setTimeout?setTimeout:void 0,Gf="function"===typeof clearTimeout?clearTimeout:void 0,Hf="function"===typeof Promise?Promise:void 0,Jf="function"===typeof queueMicrotask?queueMicrotask:"undefined"!==typeof Hf?function(a){return Hf.resolve(null).then(a).catch(If)}:Ff;function If(a){setTimeout(function(){throw a;});}
	function Kf(a,b){var c=b,d=0;do{var e=c.nextSibling;a.removeChild(c);if(e&&8===e.nodeType)if(c=e.data,"/$"===c){if(0===d){a.removeChild(e);bd(b);return}d--;}else "$"!==c&&"$?"!==c&&"$!"!==c||d++;c=e;}while(c);bd(b);}function Lf(a){for(;null!=a;a=a.nextSibling){var b=a.nodeType;if(1===b||3===b)break;if(8===b){b=a.data;if("$"===b||"$!"===b||"$?"===b)break;if("/$"===b)return null}}return a}
	function Mf(a){a=a.previousSibling;for(var b=0;a;){if(8===a.nodeType){var c=a.data;if("$"===c||"$!"===c||"$?"===c){if(0===b)return a;b--;}else "/$"===c&&b++;}a=a.previousSibling;}return null}var Nf=Math.random().toString(36).slice(2),Of="__reactFiber$"+Nf,Pf="__reactProps$"+Nf,uf="__reactContainer$"+Nf,of="__reactEvents$"+Nf,Qf="__reactListeners$"+Nf,Rf="__reactHandles$"+Nf;
	function Wc(a){var b=a[Of];if(b)return b;for(var c=a.parentNode;c;){if(b=c[uf]||c[Of]){c=b.alternate;if(null!==b.child||null!==c&&null!==c.child)for(a=Mf(a);null!==a;){if(c=a[Of])return c;a=Mf(a);}return b}a=c;c=a.parentNode;}return null}function Cb(a){a=a[Of]||a[uf];return !a||5!==a.tag&&6!==a.tag&&13!==a.tag&&3!==a.tag?null:a}function ue(a){if(5===a.tag||6===a.tag)return a.stateNode;throw Error(p(33));}function Db(a){return a[Pf]||null}var Sf=[],Tf=-1;function Uf(a){return {current:a}}
	function E(a){0>Tf||(a.current=Sf[Tf],Sf[Tf]=null,Tf--);}function G(a,b){Tf++;Sf[Tf]=a.current;a.current=b;}var Vf={},H=Uf(Vf),Wf=Uf(false),Xf=Vf;function Yf(a,b){var c=a.type.contextTypes;if(!c)return Vf;var d=a.stateNode;if(d&&d.__reactInternalMemoizedUnmaskedChildContext===b)return d.__reactInternalMemoizedMaskedChildContext;var e={},f;for(f in c)e[f]=b[f];d&&(a=a.stateNode,a.__reactInternalMemoizedUnmaskedChildContext=b,a.__reactInternalMemoizedMaskedChildContext=e);return e}
	function Zf(a){a=a.childContextTypes;return null!==a&&void 0!==a}function $f(){E(Wf);E(H);}function ag(a,b,c){if(H.current!==Vf)throw Error(p(168));G(H,b);G(Wf,c);}function bg(a,b,c){var d=a.stateNode;b=b.childContextTypes;if("function"!==typeof d.getChildContext)return c;d=d.getChildContext();for(var e in d)if(!(e in b))throw Error(p(108,Ra(a)||"Unknown",e));return A({},c,d)}
	function cg(a){a=(a=a.stateNode)&&a.__reactInternalMemoizedMergedChildContext||Vf;Xf=H.current;G(H,a);G(Wf,Wf.current);return  true}function dg(a,b,c){var d=a.stateNode;if(!d)throw Error(p(169));c?(a=bg(a,b,Xf),d.__reactInternalMemoizedMergedChildContext=a,E(Wf),E(H),G(H,a)):E(Wf);G(Wf,c);}var eg=null,fg=false,gg=false;function hg(a){null===eg?eg=[a]:eg.push(a);}function ig(a){fg=true;hg(a);}
	function jg(){if(!gg&&null!==eg){gg=true;var a=0,b=C;try{var c=eg;for(C=1;a<c.length;a++){var d=c[a];do d=d(!0);while(null!==d)}eg=null;fg=!1;}catch(e){throw null!==eg&&(eg=eg.slice(a+1)),ac(fc,jg),e;}finally{C=b,gg=false;}}return null}var kg=[],lg=0,mg=null,ng=0,og=[],pg=0,qg=null,rg=1,sg="";function tg(a,b){kg[lg++]=ng;kg[lg++]=mg;mg=a;ng=b;}
	function ug(a,b,c){og[pg++]=rg;og[pg++]=sg;og[pg++]=qg;qg=a;var d=rg;a=sg;var e=32-oc(d)-1;d&=~(1<<e);c+=1;var f=32-oc(b)+e;if(30<f){var g=e-e%5;f=(d&(1<<g)-1).toString(32);d>>=g;e-=g;rg=1<<32-oc(b)+e|c<<e|d;sg=f+a;}else rg=1<<f|c<<e|d,sg=a;}function vg(a){null!==a.return&&(tg(a,1),ug(a,1,0));}function wg(a){for(;a===mg;)mg=kg[--lg],kg[lg]=null,ng=kg[--lg],kg[lg]=null;for(;a===qg;)qg=og[--pg],og[pg]=null,sg=og[--pg],og[pg]=null,rg=og[--pg],og[pg]=null;}var xg=null,yg=null,I=false,zg=null;
	function Ag(a,b){var c=Bg(5,null,null,0);c.elementType="DELETED";c.stateNode=b;c.return=a;b=a.deletions;null===b?(a.deletions=[c],a.flags|=16):b.push(c);}
	function Cg(a,b){switch(a.tag){case 5:var c=a.type;b=1!==b.nodeType||c.toLowerCase()!==b.nodeName.toLowerCase()?null:b;return null!==b?(a.stateNode=b,xg=a,yg=Lf(b.firstChild),true):false;case 6:return b=""===a.pendingProps||3!==b.nodeType?null:b,null!==b?(a.stateNode=b,xg=a,yg=null,true):false;case 13:return b=8!==b.nodeType?null:b,null!==b?(c=null!==qg?{id:rg,overflow:sg}:null,a.memoizedState={dehydrated:b,treeContext:c,retryLane:1073741824},c=Bg(18,null,null,0),c.stateNode=b,c.return=a,a.child=c,xg=a,yg=
	null,true):false;default:return  false}}function Dg(a){return 0!==(a.mode&1)&&0===(a.flags&128)}function Eg(a){if(I){var b=yg;if(b){var c=b;if(!Cg(a,b)){if(Dg(a))throw Error(p(418));b=Lf(c.nextSibling);var d=xg;b&&Cg(a,b)?Ag(d,c):(a.flags=a.flags&-4097|2,I=false,xg=a);}}else {if(Dg(a))throw Error(p(418));a.flags=a.flags&-4097|2;I=false;xg=a;}}}function Fg(a){for(a=a.return;null!==a&&5!==a.tag&&3!==a.tag&&13!==a.tag;)a=a.return;xg=a;}
	function Gg(a){if(a!==xg)return  false;if(!I)return Fg(a),I=true,false;var b;(b=3!==a.tag)&&!(b=5!==a.tag)&&(b=a.type,b="head"!==b&&"body"!==b&&!Ef(a.type,a.memoizedProps));if(b&&(b=yg)){if(Dg(a))throw Hg(),Error(p(418));for(;b;)Ag(a,b),b=Lf(b.nextSibling);}Fg(a);if(13===a.tag){a=a.memoizedState;a=null!==a?a.dehydrated:null;if(!a)throw Error(p(317));a:{a=a.nextSibling;for(b=0;a;){if(8===a.nodeType){var c=a.data;if("/$"===c){if(0===b){yg=Lf(a.nextSibling);break a}b--;}else "$"!==c&&"$!"!==c&&"$?"!==c||b++;}a=a.nextSibling;}yg=
	null;}}else yg=xg?Lf(a.stateNode.nextSibling):null;return  true}function Hg(){for(var a=yg;a;)a=Lf(a.nextSibling);}function Ig(){yg=xg=null;I=false;}function Jg(a){null===zg?zg=[a]:zg.push(a);}var Kg=ua.ReactCurrentBatchConfig;
	function Lg(a,b,c){a=c.ref;if(null!==a&&"function"!==typeof a&&"object"!==typeof a){if(c._owner){c=c._owner;if(c){if(1!==c.tag)throw Error(p(309));var d=c.stateNode;}if(!d)throw Error(p(147,a));var e=d,f=""+a;if(null!==b&&null!==b.ref&&"function"===typeof b.ref&&b.ref._stringRef===f)return b.ref;b=function(a){var b=e.refs;null===a?delete b[f]:b[f]=a;};b._stringRef=f;return b}if("string"!==typeof a)throw Error(p(284));if(!c._owner)throw Error(p(290,a));}return a}
	function Mg(a,b){a=Object.prototype.toString.call(b);throw Error(p(31,"[object Object]"===a?"object with keys {"+Object.keys(b).join(", ")+"}":a));}function Ng(a){var b=a._init;return b(a._payload)}
	function Og(a){function b(b,c){if(a){var d=b.deletions;null===d?(b.deletions=[c],b.flags|=16):d.push(c);}}function c(c,d){if(!a)return null;for(;null!==d;)b(c,d),d=d.sibling;return null}function d(a,b){for(a=new Map;null!==b;)null!==b.key?a.set(b.key,b):a.set(b.index,b),b=b.sibling;return a}function e(a,b){a=Pg(a,b);a.index=0;a.sibling=null;return a}function f(b,c,d){b.index=d;if(!a)return b.flags|=1048576,c;d=b.alternate;if(null!==d)return d=d.index,d<c?(b.flags|=2,c):d;b.flags|=2;return c}function g(b){a&&
	null===b.alternate&&(b.flags|=2);return b}function h(a,b,c,d){if(null===b||6!==b.tag)return b=Qg(c,a.mode,d),b.return=a,b;b=e(b,c);b.return=a;return b}function k(a,b,c,d){var f=c.type;if(f===ya)return m(a,b,c.props.children,d,c.key);if(null!==b&&(b.elementType===f||"object"===typeof f&&null!==f&&f.$$typeof===Ha&&Ng(f)===b.type))return d=e(b,c.props),d.ref=Lg(a,b,c),d.return=a,d;d=Rg(c.type,c.key,c.props,null,a.mode,d);d.ref=Lg(a,b,c);d.return=a;return d}function l(a,b,c,d){if(null===b||4!==b.tag||
	b.stateNode.containerInfo!==c.containerInfo||b.stateNode.implementation!==c.implementation)return b=Sg(c,a.mode,d),b.return=a,b;b=e(b,c.children||[]);b.return=a;return b}function m(a,b,c,d,f){if(null===b||7!==b.tag)return b=Tg(c,a.mode,d,f),b.return=a,b;b=e(b,c);b.return=a;return b}function q(a,b,c){if("string"===typeof b&&""!==b||"number"===typeof b)return b=Qg(""+b,a.mode,c),b.return=a,b;if("object"===typeof b&&null!==b){switch(b.$$typeof){case va:return c=Rg(b.type,b.key,b.props,null,a.mode,c),
	c.ref=Lg(a,null,b),c.return=a,c;case wa:return b=Sg(b,a.mode,c),b.return=a,b;case Ha:var d=b._init;return q(a,d(b._payload),c)}if(eb(b)||Ka(b))return b=Tg(b,a.mode,c,null),b.return=a,b;Mg(a,b);}return null}function r(a,b,c,d){var e=null!==b?b.key:null;if("string"===typeof c&&""!==c||"number"===typeof c)return null!==e?null:h(a,b,""+c,d);if("object"===typeof c&&null!==c){switch(c.$$typeof){case va:return c.key===e?k(a,b,c,d):null;case wa:return c.key===e?l(a,b,c,d):null;case Ha:return e=c._init,r(a,
	b,e(c._payload),d)}if(eb(c)||Ka(c))return null!==e?null:m(a,b,c,d,null);Mg(a,c);}return null}function y(a,b,c,d,e){if("string"===typeof d&&""!==d||"number"===typeof d)return a=a.get(c)||null,h(b,a,""+d,e);if("object"===typeof d&&null!==d){switch(d.$$typeof){case va:return a=a.get(null===d.key?c:d.key)||null,k(b,a,d,e);case wa:return a=a.get(null===d.key?c:d.key)||null,l(b,a,d,e);case Ha:var f=d._init;return y(a,b,c,f(d._payload),e)}if(eb(d)||Ka(d))return a=a.get(c)||null,m(b,a,d,e,null);Mg(b,d);}return null}
	function n(e,g,h,k){for(var l=null,m=null,u=g,w=g=0,x=null;null!==u&&w<h.length;w++){u.index>w?(x=u,u=null):x=u.sibling;var n=r(e,u,h[w],k);if(null===n){null===u&&(u=x);break}a&&u&&null===n.alternate&&b(e,u);g=f(n,g,w);null===m?l=n:m.sibling=n;m=n;u=x;}if(w===h.length)return c(e,u),I&&tg(e,w),l;if(null===u){for(;w<h.length;w++)u=q(e,h[w],k),null!==u&&(g=f(u,g,w),null===m?l=u:m.sibling=u,m=u);I&&tg(e,w);return l}for(u=d(e,u);w<h.length;w++)x=y(u,e,w,h[w],k),null!==x&&(a&&null!==x.alternate&&u.delete(null===
	x.key?w:x.key),g=f(x,g,w),null===m?l=x:m.sibling=x,m=x);a&&u.forEach(function(a){return b(e,a)});I&&tg(e,w);return l}function t(e,g,h,k){var l=Ka(h);if("function"!==typeof l)throw Error(p(150));h=l.call(h);if(null==h)throw Error(p(151));for(var u=l=null,m=g,w=g=0,x=null,n=h.next();null!==m&&!n.done;w++,n=h.next()){m.index>w?(x=m,m=null):x=m.sibling;var t=r(e,m,n.value,k);if(null===t){null===m&&(m=x);break}a&&m&&null===t.alternate&&b(e,m);g=f(t,g,w);null===u?l=t:u.sibling=t;u=t;m=x;}if(n.done)return c(e,
	m),I&&tg(e,w),l;if(null===m){for(;!n.done;w++,n=h.next())n=q(e,n.value,k),null!==n&&(g=f(n,g,w),null===u?l=n:u.sibling=n,u=n);I&&tg(e,w);return l}for(m=d(e,m);!n.done;w++,n=h.next())n=y(m,e,w,n.value,k),null!==n&&(a&&null!==n.alternate&&m.delete(null===n.key?w:n.key),g=f(n,g,w),null===u?l=n:u.sibling=n,u=n);a&&m.forEach(function(a){return b(e,a)});I&&tg(e,w);return l}function J(a,d,f,h){"object"===typeof f&&null!==f&&f.type===ya&&null===f.key&&(f=f.props.children);if("object"===typeof f&&null!==f){switch(f.$$typeof){case va:a:{for(var k=
	f.key,l=d;null!==l;){if(l.key===k){k=f.type;if(k===ya){if(7===l.tag){c(a,l.sibling);d=e(l,f.props.children);d.return=a;a=d;break a}}else if(l.elementType===k||"object"===typeof k&&null!==k&&k.$$typeof===Ha&&Ng(k)===l.type){c(a,l.sibling);d=e(l,f.props);d.ref=Lg(a,l,f);d.return=a;a=d;break a}c(a,l);break}else b(a,l);l=l.sibling;}f.type===ya?(d=Tg(f.props.children,a.mode,h,f.key),d.return=a,a=d):(h=Rg(f.type,f.key,f.props,null,a.mode,h),h.ref=Lg(a,d,f),h.return=a,a=h);}return g(a);case wa:a:{for(l=f.key;null!==
	d;){if(d.key===l)if(4===d.tag&&d.stateNode.containerInfo===f.containerInfo&&d.stateNode.implementation===f.implementation){c(a,d.sibling);d=e(d,f.children||[]);d.return=a;a=d;break a}else {c(a,d);break}else b(a,d);d=d.sibling;}d=Sg(f,a.mode,h);d.return=a;a=d;}return g(a);case Ha:return l=f._init,J(a,d,l(f._payload),h)}if(eb(f))return n(a,d,f,h);if(Ka(f))return t(a,d,f,h);Mg(a,f);}return "string"===typeof f&&""!==f||"number"===typeof f?(f=""+f,null!==d&&6===d.tag?(c(a,d.sibling),d=e(d,f),d.return=a,a=d):
	(c(a,d),d=Qg(f,a.mode,h),d.return=a,a=d),g(a)):c(a,d)}return J}var Ug=Og(true),Vg=Og(false),Wg=Uf(null),Xg=null,Yg=null,Zg=null;function $g(){Zg=Yg=Xg=null;}function ah(a){var b=Wg.current;E(Wg);a._currentValue=b;}function bh(a,b,c){for(;null!==a;){var d=a.alternate;(a.childLanes&b)!==b?(a.childLanes|=b,null!==d&&(d.childLanes|=b)):null!==d&&(d.childLanes&b)!==b&&(d.childLanes|=b);if(a===c)break;a=a.return;}}
	function ch(a,b){Xg=a;Zg=Yg=null;a=a.dependencies;null!==a&&null!==a.firstContext&&(0!==(a.lanes&b)&&(dh=true),a.firstContext=null);}function eh(a){var b=a._currentValue;if(Zg!==a)if(a={context:a,memoizedValue:b,next:null},null===Yg){if(null===Xg)throw Error(p(308));Yg=a;Xg.dependencies={lanes:0,firstContext:a};}else Yg=Yg.next=a;return b}var fh=null;function gh(a){null===fh?fh=[a]:fh.push(a);}
	function hh(a,b,c,d){var e=b.interleaved;null===e?(c.next=c,gh(b)):(c.next=e.next,e.next=c);b.interleaved=c;return ih(a,d)}function ih(a,b){a.lanes|=b;var c=a.alternate;null!==c&&(c.lanes|=b);c=a;for(a=a.return;null!==a;)a.childLanes|=b,c=a.alternate,null!==c&&(c.childLanes|=b),c=a,a=a.return;return 3===c.tag?c.stateNode:null}var jh=false;function kh(a){a.updateQueue={baseState:a.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null};}
	function lh(a,b){a=a.updateQueue;b.updateQueue===a&&(b.updateQueue={baseState:a.baseState,firstBaseUpdate:a.firstBaseUpdate,lastBaseUpdate:a.lastBaseUpdate,shared:a.shared,effects:a.effects});}function mh(a,b){return {eventTime:a,lane:b,tag:0,payload:null,callback:null,next:null}}
	function nh(a,b,c){var d=a.updateQueue;if(null===d)return null;d=d.shared;if(0!==(K&2)){var e=d.pending;null===e?b.next=b:(b.next=e.next,e.next=b);d.pending=b;return ih(a,c)}e=d.interleaved;null===e?(b.next=b,gh(d)):(b.next=e.next,e.next=b);d.interleaved=b;return ih(a,c)}function oh(a,b,c){b=b.updateQueue;if(null!==b&&(b=b.shared,0!==(c&4194240))){var d=b.lanes;d&=a.pendingLanes;c|=d;b.lanes=c;Cc(a,c);}}
	function ph(a,b){var c=a.updateQueue,d=a.alternate;if(null!==d&&(d=d.updateQueue,c===d)){var e=null,f=null;c=c.firstBaseUpdate;if(null!==c){do{var g={eventTime:c.eventTime,lane:c.lane,tag:c.tag,payload:c.payload,callback:c.callback,next:null};null===f?e=f=g:f=f.next=g;c=c.next;}while(null!==c);null===f?e=f=b:f=f.next=b;}else e=f=b;c={baseState:d.baseState,firstBaseUpdate:e,lastBaseUpdate:f,shared:d.shared,effects:d.effects};a.updateQueue=c;return}a=c.lastBaseUpdate;null===a?c.firstBaseUpdate=b:a.next=
	b;c.lastBaseUpdate=b;}
	function qh(a,b,c,d){var e=a.updateQueue;jh=false;var f=e.firstBaseUpdate,g=e.lastBaseUpdate,h=e.shared.pending;if(null!==h){e.shared.pending=null;var k=h,l=k.next;k.next=null;null===g?f=l:g.next=l;g=k;var m=a.alternate;null!==m&&(m=m.updateQueue,h=m.lastBaseUpdate,h!==g&&(null===h?m.firstBaseUpdate=l:h.next=l,m.lastBaseUpdate=k));}if(null!==f){var q=e.baseState;g=0;m=l=k=null;h=f;do{var r=h.lane,y=h.eventTime;if((d&r)===r){null!==m&&(m=m.next={eventTime:y,lane:0,tag:h.tag,payload:h.payload,callback:h.callback,
	next:null});a:{var n=a,t=h;r=b;y=c;switch(t.tag){case 1:n=t.payload;if("function"===typeof n){q=n.call(y,q,r);break a}q=n;break a;case 3:n.flags=n.flags&-65537|128;case 0:n=t.payload;r="function"===typeof n?n.call(y,q,r):n;if(null===r||void 0===r)break a;q=A({},q,r);break a;case 2:jh=true;}}null!==h.callback&&0!==h.lane&&(a.flags|=64,r=e.effects,null===r?e.effects=[h]:r.push(h));}else y={eventTime:y,lane:r,tag:h.tag,payload:h.payload,callback:h.callback,next:null},null===m?(l=m=y,k=q):m=m.next=y,g|=r;
	h=h.next;if(null===h)if(h=e.shared.pending,null===h)break;else r=h,h=r.next,r.next=null,e.lastBaseUpdate=r,e.shared.pending=null;}while(1);null===m&&(k=q);e.baseState=k;e.firstBaseUpdate=l;e.lastBaseUpdate=m;b=e.shared.interleaved;if(null!==b){e=b;do g|=e.lane,e=e.next;while(e!==b)}else null===f&&(e.shared.lanes=0);rh|=g;a.lanes=g;a.memoizedState=q;}}
	function sh(a,b,c){a=b.effects;b.effects=null;if(null!==a)for(b=0;b<a.length;b++){var d=a[b],e=d.callback;if(null!==e){d.callback=null;d=c;if("function"!==typeof e)throw Error(p(191,e));e.call(d);}}}var th={},uh=Uf(th),vh=Uf(th),wh=Uf(th);function xh(a){if(a===th)throw Error(p(174));return a}
	function yh(a,b){G(wh,b);G(vh,a);G(uh,th);a=b.nodeType;switch(a){case 9:case 11:b=(b=b.documentElement)?b.namespaceURI:lb(null,"");break;default:a=8===a?b.parentNode:b,b=a.namespaceURI||null,a=a.tagName,b=lb(b,a);}E(uh);G(uh,b);}function zh(){E(uh);E(vh);E(wh);}function Ah(a){xh(wh.current);var b=xh(uh.current);var c=lb(b,a.type);b!==c&&(G(vh,a),G(uh,c));}function Bh(a){vh.current===a&&(E(uh),E(vh));}var L=Uf(0);
	function Ch(a){for(var b=a;null!==b;){if(13===b.tag){var c=b.memoizedState;if(null!==c&&(c=c.dehydrated,null===c||"$?"===c.data||"$!"===c.data))return b}else if(19===b.tag&&void 0!==b.memoizedProps.revealOrder){if(0!==(b.flags&128))return b}else if(null!==b.child){b.child.return=b;b=b.child;continue}if(b===a)break;for(;null===b.sibling;){if(null===b.return||b.return===a)return null;b=b.return;}b.sibling.return=b.return;b=b.sibling;}return null}var Dh=[];
	function Eh(){for(var a=0;a<Dh.length;a++)Dh[a]._workInProgressVersionPrimary=null;Dh.length=0;}var Fh=ua.ReactCurrentDispatcher,Gh=ua.ReactCurrentBatchConfig,Hh=0,M=null,N=null,O=null,Ih=false,Jh=false,Kh=0,Lh=0;function P(){throw Error(p(321));}function Mh(a,b){if(null===b)return  false;for(var c=0;c<b.length&&c<a.length;c++)if(!He(a[c],b[c]))return  false;return  true}
	function Nh(a,b,c,d,e,f){Hh=f;M=b;b.memoizedState=null;b.updateQueue=null;b.lanes=0;Fh.current=null===a||null===a.memoizedState?Oh:Ph;a=c(d,e);if(Jh){f=0;do{Jh=false;Kh=0;if(25<=f)throw Error(p(301));f+=1;O=N=null;b.updateQueue=null;Fh.current=Qh;a=c(d,e);}while(Jh)}Fh.current=Rh;b=null!==N&&null!==N.next;Hh=0;O=N=M=null;Ih=false;if(b)throw Error(p(300));return a}function Sh(){var a=0!==Kh;Kh=0;return a}
	function Th(){var a={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};null===O?M.memoizedState=O=a:O=O.next=a;return O}function Uh(){if(null===N){var a=M.alternate;a=null!==a?a.memoizedState:null;}else a=N.next;var b=null===O?M.memoizedState:O.next;if(null!==b)O=b,N=a;else {if(null===a)throw Error(p(310));N=a;a={memoizedState:N.memoizedState,baseState:N.baseState,baseQueue:N.baseQueue,queue:N.queue,next:null};null===O?M.memoizedState=O=a:O=O.next=a;}return O}
	function Vh(a,b){return "function"===typeof b?b(a):b}
	function Wh(a){var b=Uh(),c=b.queue;if(null===c)throw Error(p(311));c.lastRenderedReducer=a;var d=N,e=d.baseQueue,f=c.pending;if(null!==f){if(null!==e){var g=e.next;e.next=f.next;f.next=g;}d.baseQueue=e=f;c.pending=null;}if(null!==e){f=e.next;d=d.baseState;var h=g=null,k=null,l=f;do{var m=l.lane;if((Hh&m)===m)null!==k&&(k=k.next={lane:0,action:l.action,hasEagerState:l.hasEagerState,eagerState:l.eagerState,next:null}),d=l.hasEagerState?l.eagerState:a(d,l.action);else {var q={lane:m,action:l.action,hasEagerState:l.hasEagerState,
	eagerState:l.eagerState,next:null};null===k?(h=k=q,g=d):k=k.next=q;M.lanes|=m;rh|=m;}l=l.next;}while(null!==l&&l!==f);null===k?g=d:k.next=h;He(d,b.memoizedState)||(dh=true);b.memoizedState=d;b.baseState=g;b.baseQueue=k;c.lastRenderedState=d;}a=c.interleaved;if(null!==a){e=a;do f=e.lane,M.lanes|=f,rh|=f,e=e.next;while(e!==a)}else null===e&&(c.lanes=0);return [b.memoizedState,c.dispatch]}
	function Xh(a){var b=Uh(),c=b.queue;if(null===c)throw Error(p(311));c.lastRenderedReducer=a;var d=c.dispatch,e=c.pending,f=b.memoizedState;if(null!==e){c.pending=null;var g=e=e.next;do f=a(f,g.action),g=g.next;while(g!==e);He(f,b.memoizedState)||(dh=true);b.memoizedState=f;null===b.baseQueue&&(b.baseState=f);c.lastRenderedState=f;}return [f,d]}function Yh(){}
	function Zh(a,b){var c=M,d=Uh(),e=b(),f=!He(d.memoizedState,e);f&&(d.memoizedState=e,dh=true);d=d.queue;$h(ai.bind(null,c,d,a),[a]);if(d.getSnapshot!==b||f||null!==O&&O.memoizedState.tag&1){c.flags|=2048;bi(9,ci.bind(null,c,d,e,b),void 0,null);if(null===Q)throw Error(p(349));0!==(Hh&30)||di(c,b,e);}return e}function di(a,b,c){a.flags|=16384;a={getSnapshot:b,value:c};b=M.updateQueue;null===b?(b={lastEffect:null,stores:null},M.updateQueue=b,b.stores=[a]):(c=b.stores,null===c?b.stores=[a]:c.push(a));}
	function ci(a,b,c,d){b.value=c;b.getSnapshot=d;ei(b)&&fi(a);}function ai(a,b,c){return c(function(){ei(b)&&fi(a);})}function ei(a){var b=a.getSnapshot;a=a.value;try{var c=b();return !He(a,c)}catch(d){return  true}}function fi(a){var b=ih(a,1);null!==b&&gi(b,a,1,-1);}
	function hi(a){var b=Th();"function"===typeof a&&(a=a());b.memoizedState=b.baseState=a;a={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Vh,lastRenderedState:a};b.queue=a;a=a.dispatch=ii.bind(null,M,a);return [b.memoizedState,a]}
	function bi(a,b,c,d){a={tag:a,create:b,destroy:c,deps:d,next:null};b=M.updateQueue;null===b?(b={lastEffect:null,stores:null},M.updateQueue=b,b.lastEffect=a.next=a):(c=b.lastEffect,null===c?b.lastEffect=a.next=a:(d=c.next,c.next=a,a.next=d,b.lastEffect=a));return a}function ji(){return Uh().memoizedState}function ki(a,b,c,d){var e=Th();M.flags|=a;e.memoizedState=bi(1|b,c,void 0,void 0===d?null:d);}
	function li(a,b,c,d){var e=Uh();d=void 0===d?null:d;var f=void 0;if(null!==N){var g=N.memoizedState;f=g.destroy;if(null!==d&&Mh(d,g.deps)){e.memoizedState=bi(b,c,f,d);return}}M.flags|=a;e.memoizedState=bi(1|b,c,f,d);}function mi(a,b){return ki(8390656,8,a,b)}function $h(a,b){return li(2048,8,a,b)}function ni(a,b){return li(4,2,a,b)}function oi(a,b){return li(4,4,a,b)}
	function pi(a,b){if("function"===typeof b)return a=a(),b(a),function(){b(null);};if(null!==b&&void 0!==b)return a=a(),b.current=a,function(){b.current=null;}}function qi(a,b,c){c=null!==c&&void 0!==c?c.concat([a]):null;return li(4,4,pi.bind(null,b,a),c)}function ri(){}function si(a,b){var c=Uh();b=void 0===b?null:b;var d=c.memoizedState;if(null!==d&&null!==b&&Mh(b,d[1]))return d[0];c.memoizedState=[a,b];return a}
	function ti(a,b){var c=Uh();b=void 0===b?null:b;var d=c.memoizedState;if(null!==d&&null!==b&&Mh(b,d[1]))return d[0];a=a();c.memoizedState=[a,b];return a}function ui(a,b,c){if(0===(Hh&21))return a.baseState&&(a.baseState=false,dh=true),a.memoizedState=c;He(c,b)||(c=yc(),M.lanes|=c,rh|=c,a.baseState=true);return b}function vi(a,b){var c=C;C=0!==c&&4>c?c:4;a(true);var d=Gh.transition;Gh.transition={};try{a(!1),b();}finally{C=c,Gh.transition=d;}}function wi(){return Uh().memoizedState}
	function xi(a,b,c){var d=yi(a);c={lane:d,action:c,hasEagerState:false,eagerState:null,next:null};if(zi(a))Ai(b,c);else if(c=hh(a,b,c,d),null!==c){var e=R();gi(c,a,d,e);Bi(c,b,d);}}
	function ii(a,b,c){var d=yi(a),e={lane:d,action:c,hasEagerState:false,eagerState:null,next:null};if(zi(a))Ai(b,e);else {var f=a.alternate;if(0===a.lanes&&(null===f||0===f.lanes)&&(f=b.lastRenderedReducer,null!==f))try{var g=b.lastRenderedState,h=f(g,c);e.hasEagerState=!0;e.eagerState=h;if(He(h,g)){var k=b.interleaved;null===k?(e.next=e,gh(b)):(e.next=k.next,k.next=e);b.interleaved=e;return}}catch(l){}finally{}c=hh(a,b,e,d);null!==c&&(e=R(),gi(c,a,d,e),Bi(c,b,d));}}
	function zi(a){var b=a.alternate;return a===M||null!==b&&b===M}function Ai(a,b){Jh=Ih=true;var c=a.pending;null===c?b.next=b:(b.next=c.next,c.next=b);a.pending=b;}function Bi(a,b,c){if(0!==(c&4194240)){var d=b.lanes;d&=a.pendingLanes;c|=d;b.lanes=c;Cc(a,c);}}
	var Rh={readContext:eh,useCallback:P,useContext:P,useEffect:P,useImperativeHandle:P,useInsertionEffect:P,useLayoutEffect:P,useMemo:P,useReducer:P,useRef:P,useState:P,useDebugValue:P,useDeferredValue:P,useTransition:P,useMutableSource:P,useSyncExternalStore:P,useId:P,unstable_isNewReconciler:false},Oh={readContext:eh,useCallback:function(a,b){Th().memoizedState=[a,void 0===b?null:b];return a},useContext:eh,useEffect:mi,useImperativeHandle:function(a,b,c){c=null!==c&&void 0!==c?c.concat([a]):null;return ki(4194308,
	4,pi.bind(null,b,a),c)},useLayoutEffect:function(a,b){return ki(4194308,4,a,b)},useInsertionEffect:function(a,b){return ki(4,2,a,b)},useMemo:function(a,b){var c=Th();b=void 0===b?null:b;a=a();c.memoizedState=[a,b];return a},useReducer:function(a,b,c){var d=Th();b=void 0!==c?c(b):b;d.memoizedState=d.baseState=b;a={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:a,lastRenderedState:b};d.queue=a;a=a.dispatch=xi.bind(null,M,a);return [d.memoizedState,a]},useRef:function(a){var b=
	Th();a={current:a};return b.memoizedState=a},useState:hi,useDebugValue:ri,useDeferredValue:function(a){return Th().memoizedState=a},useTransition:function(){var a=hi(false),b=a[0];a=vi.bind(null,a[1]);Th().memoizedState=a;return [b,a]},useMutableSource:function(){},useSyncExternalStore:function(a,b,c){var d=M,e=Th();if(I){if(void 0===c)throw Error(p(407));c=c();}else {c=b();if(null===Q)throw Error(p(349));0!==(Hh&30)||di(d,b,c);}e.memoizedState=c;var f={value:c,getSnapshot:b};e.queue=f;mi(ai.bind(null,d,
	f,a),[a]);d.flags|=2048;bi(9,ci.bind(null,d,f,c,b),void 0,null);return c},useId:function(){var a=Th(),b=Q.identifierPrefix;if(I){var c=sg;var d=rg;c=(d&~(1<<32-oc(d)-1)).toString(32)+c;b=":"+b+"R"+c;c=Kh++;0<c&&(b+="H"+c.toString(32));b+=":";}else c=Lh++,b=":"+b+"r"+c.toString(32)+":";return a.memoizedState=b},unstable_isNewReconciler:false},Ph={readContext:eh,useCallback:si,useContext:eh,useEffect:$h,useImperativeHandle:qi,useInsertionEffect:ni,useLayoutEffect:oi,useMemo:ti,useReducer:Wh,useRef:ji,useState:function(){return Wh(Vh)},
	useDebugValue:ri,useDeferredValue:function(a){var b=Uh();return ui(b,N.memoizedState,a)},useTransition:function(){var a=Wh(Vh)[0],b=Uh().memoizedState;return [a,b]},useMutableSource:Yh,useSyncExternalStore:Zh,useId:wi,unstable_isNewReconciler:false},Qh={readContext:eh,useCallback:si,useContext:eh,useEffect:$h,useImperativeHandle:qi,useInsertionEffect:ni,useLayoutEffect:oi,useMemo:ti,useReducer:Xh,useRef:ji,useState:function(){return Xh(Vh)},useDebugValue:ri,useDeferredValue:function(a){var b=Uh();return null===
	N?b.memoizedState=a:ui(b,N.memoizedState,a)},useTransition:function(){var a=Xh(Vh)[0],b=Uh().memoizedState;return [a,b]},useMutableSource:Yh,useSyncExternalStore:Zh,useId:wi,unstable_isNewReconciler:false};function Ci(a,b){if(a&&a.defaultProps){b=A({},b);a=a.defaultProps;for(var c in a) void 0===b[c]&&(b[c]=a[c]);return b}return b}function Di(a,b,c,d){b=a.memoizedState;c=c(d,b);c=null===c||void 0===c?b:A({},b,c);a.memoizedState=c;0===a.lanes&&(a.updateQueue.baseState=c);}
	var Ei={isMounted:function(a){return (a=a._reactInternals)?Vb(a)===a:false},enqueueSetState:function(a,b,c){a=a._reactInternals;var d=R(),e=yi(a),f=mh(d,e);f.payload=b;void 0!==c&&null!==c&&(f.callback=c);b=nh(a,f,e);null!==b&&(gi(b,a,e,d),oh(b,a,e));},enqueueReplaceState:function(a,b,c){a=a._reactInternals;var d=R(),e=yi(a),f=mh(d,e);f.tag=1;f.payload=b;void 0!==c&&null!==c&&(f.callback=c);b=nh(a,f,e);null!==b&&(gi(b,a,e,d),oh(b,a,e));},enqueueForceUpdate:function(a,b){a=a._reactInternals;var c=R(),d=
	yi(a),e=mh(c,d);e.tag=2;void 0!==b&&null!==b&&(e.callback=b);b=nh(a,e,d);null!==b&&(gi(b,a,d,c),oh(b,a,d));}};function Fi(a,b,c,d,e,f,g){a=a.stateNode;return "function"===typeof a.shouldComponentUpdate?a.shouldComponentUpdate(d,f,g):b.prototype&&b.prototype.isPureReactComponent?!Ie(c,d)||!Ie(e,f):true}
	function Gi(a,b,c){var d=false,e=Vf;var f=b.contextType;"object"===typeof f&&null!==f?f=eh(f):(e=Zf(b)?Xf:H.current,d=b.contextTypes,f=(d=null!==d&&void 0!==d)?Yf(a,e):Vf);b=new b(c,f);a.memoizedState=null!==b.state&&void 0!==b.state?b.state:null;b.updater=Ei;a.stateNode=b;b._reactInternals=a;d&&(a=a.stateNode,a.__reactInternalMemoizedUnmaskedChildContext=e,a.__reactInternalMemoizedMaskedChildContext=f);return b}
	function Hi(a,b,c,d){a=b.state;"function"===typeof b.componentWillReceiveProps&&b.componentWillReceiveProps(c,d);"function"===typeof b.UNSAFE_componentWillReceiveProps&&b.UNSAFE_componentWillReceiveProps(c,d);b.state!==a&&Ei.enqueueReplaceState(b,b.state,null);}
	function Ii(a,b,c,d){var e=a.stateNode;e.props=c;e.state=a.memoizedState;e.refs={};kh(a);var f=b.contextType;"object"===typeof f&&null!==f?e.context=eh(f):(f=Zf(b)?Xf:H.current,e.context=Yf(a,f));e.state=a.memoizedState;f=b.getDerivedStateFromProps;"function"===typeof f&&(Di(a,b,f,c),e.state=a.memoizedState);"function"===typeof b.getDerivedStateFromProps||"function"===typeof e.getSnapshotBeforeUpdate||"function"!==typeof e.UNSAFE_componentWillMount&&"function"!==typeof e.componentWillMount||(b=e.state,
	"function"===typeof e.componentWillMount&&e.componentWillMount(),"function"===typeof e.UNSAFE_componentWillMount&&e.UNSAFE_componentWillMount(),b!==e.state&&Ei.enqueueReplaceState(e,e.state,null),qh(a,c,e,d),e.state=a.memoizedState);"function"===typeof e.componentDidMount&&(a.flags|=4194308);}function Ji(a,b){try{var c="",d=b;do c+=Pa(d),d=d.return;while(d);var e=c;}catch(f){e="\nError generating stack: "+f.message+"\n"+f.stack;}return {value:a,source:b,stack:e,digest:null}}
	function Ki(a,b,c){return {value:a,source:null,stack:null!=c?c:null,digest:null!=b?b:null}}function Li(a,b){try{console.error(b.value);}catch(c){setTimeout(function(){throw c;});}}var Mi="function"===typeof WeakMap?WeakMap:Map;function Ni(a,b,c){c=mh(-1,c);c.tag=3;c.payload={element:null};var d=b.value;c.callback=function(){Oi||(Oi=true,Pi=d);Li(a,b);};return c}
	function Qi(a,b,c){c=mh(-1,c);c.tag=3;var d=a.type.getDerivedStateFromError;if("function"===typeof d){var e=b.value;c.payload=function(){return d(e)};c.callback=function(){Li(a,b);};}var f=a.stateNode;null!==f&&"function"===typeof f.componentDidCatch&&(c.callback=function(){Li(a,b);"function"!==typeof d&&(null===Ri?Ri=new Set([this]):Ri.add(this));var c=b.stack;this.componentDidCatch(b.value,{componentStack:null!==c?c:""});});return c}
	function Si(a,b,c){var d=a.pingCache;if(null===d){d=a.pingCache=new Mi;var e=new Set;d.set(b,e);}else e=d.get(b),void 0===e&&(e=new Set,d.set(b,e));e.has(c)||(e.add(c),a=Ti.bind(null,a,b,c),b.then(a,a));}function Ui(a){do{var b;if(b=13===a.tag)b=a.memoizedState,b=null!==b?null!==b.dehydrated?true:false:true;if(b)return a;a=a.return;}while(null!==a);return null}
	function Vi(a,b,c,d,e){if(0===(a.mode&1))return a===b?a.flags|=65536:(a.flags|=128,c.flags|=131072,c.flags&=-52805,1===c.tag&&(null===c.alternate?c.tag=17:(b=mh(-1,1),b.tag=2,nh(c,b,1))),c.lanes|=1),a;a.flags|=65536;a.lanes=e;return a}var Wi=ua.ReactCurrentOwner,dh=false;function Xi(a,b,c,d){b.child=null===a?Vg(b,null,c,d):Ug(b,a.child,c,d);}
	function Yi(a,b,c,d,e){c=c.render;var f=b.ref;ch(b,e);d=Nh(a,b,c,d,f,e);c=Sh();if(null!==a&&!dh)return b.updateQueue=a.updateQueue,b.flags&=-2053,a.lanes&=~e,Zi(a,b,e);I&&c&&vg(b);b.flags|=1;Xi(a,b,d,e);return b.child}
	function $i(a,b,c,d,e){if(null===a){var f=c.type;if("function"===typeof f&&!aj(f)&&void 0===f.defaultProps&&null===c.compare&&void 0===c.defaultProps)return b.tag=15,b.type=f,bj(a,b,f,d,e);a=Rg(c.type,null,d,b,b.mode,e);a.ref=b.ref;a.return=b;return b.child=a}f=a.child;if(0===(a.lanes&e)){var g=f.memoizedProps;c=c.compare;c=null!==c?c:Ie;if(c(g,d)&&a.ref===b.ref)return Zi(a,b,e)}b.flags|=1;a=Pg(f,d);a.ref=b.ref;a.return=b;return b.child=a}
	function bj(a,b,c,d,e){if(null!==a){var f=a.memoizedProps;if(Ie(f,d)&&a.ref===b.ref)if(dh=false,b.pendingProps=d=f,0!==(a.lanes&e))0!==(a.flags&131072)&&(dh=true);else return b.lanes=a.lanes,Zi(a,b,e)}return cj(a,b,c,d,e)}
	function dj(a,b,c){var d=b.pendingProps,e=d.children,f=null!==a?a.memoizedState:null;if("hidden"===d.mode)if(0===(b.mode&1))b.memoizedState={baseLanes:0,cachePool:null,transitions:null},G(ej,fj),fj|=c;else {if(0===(c&1073741824))return a=null!==f?f.baseLanes|c:c,b.lanes=b.childLanes=1073741824,b.memoizedState={baseLanes:a,cachePool:null,transitions:null},b.updateQueue=null,G(ej,fj),fj|=a,null;b.memoizedState={baseLanes:0,cachePool:null,transitions:null};d=null!==f?f.baseLanes:c;G(ej,fj);fj|=d;}else null!==
	f?(d=f.baseLanes|c,b.memoizedState=null):d=c,G(ej,fj),fj|=d;Xi(a,b,e,c);return b.child}function gj(a,b){var c=b.ref;if(null===a&&null!==c||null!==a&&a.ref!==c)b.flags|=512,b.flags|=2097152;}function cj(a,b,c,d,e){var f=Zf(c)?Xf:H.current;f=Yf(b,f);ch(b,e);c=Nh(a,b,c,d,f,e);d=Sh();if(null!==a&&!dh)return b.updateQueue=a.updateQueue,b.flags&=-2053,a.lanes&=~e,Zi(a,b,e);I&&d&&vg(b);b.flags|=1;Xi(a,b,c,e);return b.child}
	function hj(a,b,c,d,e){if(Zf(c)){var f=true;cg(b);}else f=false;ch(b,e);if(null===b.stateNode)ij(a,b),Gi(b,c,d),Ii(b,c,d,e),d=true;else if(null===a){var g=b.stateNode,h=b.memoizedProps;g.props=h;var k=g.context,l=c.contextType;"object"===typeof l&&null!==l?l=eh(l):(l=Zf(c)?Xf:H.current,l=Yf(b,l));var m=c.getDerivedStateFromProps,q="function"===typeof m||"function"===typeof g.getSnapshotBeforeUpdate;q||"function"!==typeof g.UNSAFE_componentWillReceiveProps&&"function"!==typeof g.componentWillReceiveProps||
	(h!==d||k!==l)&&Hi(b,g,d,l);jh=false;var r=b.memoizedState;g.state=r;qh(b,d,g,e);k=b.memoizedState;h!==d||r!==k||Wf.current||jh?("function"===typeof m&&(Di(b,c,m,d),k=b.memoizedState),(h=jh||Fi(b,c,h,d,r,k,l))?(q||"function"!==typeof g.UNSAFE_componentWillMount&&"function"!==typeof g.componentWillMount||("function"===typeof g.componentWillMount&&g.componentWillMount(),"function"===typeof g.UNSAFE_componentWillMount&&g.UNSAFE_componentWillMount()),"function"===typeof g.componentDidMount&&(b.flags|=4194308)):
	("function"===typeof g.componentDidMount&&(b.flags|=4194308),b.memoizedProps=d,b.memoizedState=k),g.props=d,g.state=k,g.context=l,d=h):("function"===typeof g.componentDidMount&&(b.flags|=4194308),d=false);}else {g=b.stateNode;lh(a,b);h=b.memoizedProps;l=b.type===b.elementType?h:Ci(b.type,h);g.props=l;q=b.pendingProps;r=g.context;k=c.contextType;"object"===typeof k&&null!==k?k=eh(k):(k=Zf(c)?Xf:H.current,k=Yf(b,k));var y=c.getDerivedStateFromProps;(m="function"===typeof y||"function"===typeof g.getSnapshotBeforeUpdate)||
	"function"!==typeof g.UNSAFE_componentWillReceiveProps&&"function"!==typeof g.componentWillReceiveProps||(h!==q||r!==k)&&Hi(b,g,d,k);jh=false;r=b.memoizedState;g.state=r;qh(b,d,g,e);var n=b.memoizedState;h!==q||r!==n||Wf.current||jh?("function"===typeof y&&(Di(b,c,y,d),n=b.memoizedState),(l=jh||Fi(b,c,l,d,r,n,k)||false)?(m||"function"!==typeof g.UNSAFE_componentWillUpdate&&"function"!==typeof g.componentWillUpdate||("function"===typeof g.componentWillUpdate&&g.componentWillUpdate(d,n,k),"function"===typeof g.UNSAFE_componentWillUpdate&&
	g.UNSAFE_componentWillUpdate(d,n,k)),"function"===typeof g.componentDidUpdate&&(b.flags|=4),"function"===typeof g.getSnapshotBeforeUpdate&&(b.flags|=1024)):("function"!==typeof g.componentDidUpdate||h===a.memoizedProps&&r===a.memoizedState||(b.flags|=4),"function"!==typeof g.getSnapshotBeforeUpdate||h===a.memoizedProps&&r===a.memoizedState||(b.flags|=1024),b.memoizedProps=d,b.memoizedState=n),g.props=d,g.state=n,g.context=k,d=l):("function"!==typeof g.componentDidUpdate||h===a.memoizedProps&&r===
	a.memoizedState||(b.flags|=4),"function"!==typeof g.getSnapshotBeforeUpdate||h===a.memoizedProps&&r===a.memoizedState||(b.flags|=1024),d=false);}return jj(a,b,c,d,f,e)}
	function jj(a,b,c,d,e,f){gj(a,b);var g=0!==(b.flags&128);if(!d&&!g)return e&&dg(b,c,false),Zi(a,b,f);d=b.stateNode;Wi.current=b;var h=g&&"function"!==typeof c.getDerivedStateFromError?null:d.render();b.flags|=1;null!==a&&g?(b.child=Ug(b,a.child,null,f),b.child=Ug(b,null,h,f)):Xi(a,b,h,f);b.memoizedState=d.state;e&&dg(b,c,true);return b.child}function kj(a){var b=a.stateNode;b.pendingContext?ag(a,b.pendingContext,b.pendingContext!==b.context):b.context&&ag(a,b.context,false);yh(a,b.containerInfo);}
	function lj(a,b,c,d,e){Ig();Jg(e);b.flags|=256;Xi(a,b,c,d);return b.child}var mj={dehydrated:null,treeContext:null,retryLane:0};function nj(a){return {baseLanes:a,cachePool:null,transitions:null}}
	function oj(a,b,c){var d=b.pendingProps,e=L.current,f=false,g=0!==(b.flags&128),h;(h=g)||(h=null!==a&&null===a.memoizedState?false:0!==(e&2));if(h)f=true,b.flags&=-129;else if(null===a||null!==a.memoizedState)e|=1;G(L,e&1);if(null===a){Eg(b);a=b.memoizedState;if(null!==a&&(a=a.dehydrated,null!==a))return 0===(b.mode&1)?b.lanes=1:"$!"===a.data?b.lanes=8:b.lanes=1073741824,null;g=d.children;a=d.fallback;return f?(d=b.mode,f=b.child,g={mode:"hidden",children:g},0===(d&1)&&null!==f?(f.childLanes=0,f.pendingProps=
	g):f=pj(g,d,0,null),a=Tg(a,d,c,null),f.return=b,a.return=b,f.sibling=a,b.child=f,b.child.memoizedState=nj(c),b.memoizedState=mj,a):qj(b,g)}e=a.memoizedState;if(null!==e&&(h=e.dehydrated,null!==h))return rj(a,b,g,d,h,e,c);if(f){f=d.fallback;g=b.mode;e=a.child;h=e.sibling;var k={mode:"hidden",children:d.children};0===(g&1)&&b.child!==e?(d=b.child,d.childLanes=0,d.pendingProps=k,b.deletions=null):(d=Pg(e,k),d.subtreeFlags=e.subtreeFlags&14680064);null!==h?f=Pg(h,f):(f=Tg(f,g,c,null),f.flags|=2);f.return=
	b;d.return=b;d.sibling=f;b.child=d;d=f;f=b.child;g=a.child.memoizedState;g=null===g?nj(c):{baseLanes:g.baseLanes|c,cachePool:null,transitions:g.transitions};f.memoizedState=g;f.childLanes=a.childLanes&~c;b.memoizedState=mj;return d}f=a.child;a=f.sibling;d=Pg(f,{mode:"visible",children:d.children});0===(b.mode&1)&&(d.lanes=c);d.return=b;d.sibling=null;null!==a&&(c=b.deletions,null===c?(b.deletions=[a],b.flags|=16):c.push(a));b.child=d;b.memoizedState=null;return d}
	function qj(a,b){b=pj({mode:"visible",children:b},a.mode,0,null);b.return=a;return a.child=b}function sj(a,b,c,d){null!==d&&Jg(d);Ug(b,a.child,null,c);a=qj(b,b.pendingProps.children);a.flags|=2;b.memoizedState=null;return a}
	function rj(a,b,c,d,e,f,g){if(c){if(b.flags&256)return b.flags&=-257,d=Ki(Error(p(422))),sj(a,b,g,d);if(null!==b.memoizedState)return b.child=a.child,b.flags|=128,null;f=d.fallback;e=b.mode;d=pj({mode:"visible",children:d.children},e,0,null);f=Tg(f,e,g,null);f.flags|=2;d.return=b;f.return=b;d.sibling=f;b.child=d;0!==(b.mode&1)&&Ug(b,a.child,null,g);b.child.memoizedState=nj(g);b.memoizedState=mj;return f}if(0===(b.mode&1))return sj(a,b,g,null);if("$!"===e.data){d=e.nextSibling&&e.nextSibling.dataset;
	if(d)var h=d.dgst;d=h;f=Error(p(419));d=Ki(f,d,void 0);return sj(a,b,g,d)}h=0!==(g&a.childLanes);if(dh||h){d=Q;if(null!==d){switch(g&-g){case 4:e=2;break;case 16:e=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:e=32;break;case 536870912:e=268435456;break;default:e=0;}e=0!==(e&(d.suspendedLanes|g))?0:e;
	0!==e&&e!==f.retryLane&&(f.retryLane=e,ih(a,e),gi(d,a,e,-1));}tj();d=Ki(Error(p(421)));return sj(a,b,g,d)}if("$?"===e.data)return b.flags|=128,b.child=a.child,b=uj.bind(null,a),e._reactRetry=b,null;a=f.treeContext;yg=Lf(e.nextSibling);xg=b;I=true;zg=null;null!==a&&(og[pg++]=rg,og[pg++]=sg,og[pg++]=qg,rg=a.id,sg=a.overflow,qg=b);b=qj(b,d.children);b.flags|=4096;return b}function vj(a,b,c){a.lanes|=b;var d=a.alternate;null!==d&&(d.lanes|=b);bh(a.return,b,c);}
	function wj(a,b,c,d,e){var f=a.memoizedState;null===f?a.memoizedState={isBackwards:b,rendering:null,renderingStartTime:0,last:d,tail:c,tailMode:e}:(f.isBackwards=b,f.rendering=null,f.renderingStartTime=0,f.last=d,f.tail=c,f.tailMode=e);}
	function xj(a,b,c){var d=b.pendingProps,e=d.revealOrder,f=d.tail;Xi(a,b,d.children,c);d=L.current;if(0!==(d&2))d=d&1|2,b.flags|=128;else {if(null!==a&&0!==(a.flags&128))a:for(a=b.child;null!==a;){if(13===a.tag)null!==a.memoizedState&&vj(a,c,b);else if(19===a.tag)vj(a,c,b);else if(null!==a.child){a.child.return=a;a=a.child;continue}if(a===b)break a;for(;null===a.sibling;){if(null===a.return||a.return===b)break a;a=a.return;}a.sibling.return=a.return;a=a.sibling;}d&=1;}G(L,d);if(0===(b.mode&1))b.memoizedState=
	null;else switch(e){case "forwards":c=b.child;for(e=null;null!==c;)a=c.alternate,null!==a&&null===Ch(a)&&(e=c),c=c.sibling;c=e;null===c?(e=b.child,b.child=null):(e=c.sibling,c.sibling=null);wj(b,false,e,c,f);break;case "backwards":c=null;e=b.child;for(b.child=null;null!==e;){a=e.alternate;if(null!==a&&null===Ch(a)){b.child=e;break}a=e.sibling;e.sibling=c;c=e;e=a;}wj(b,true,c,null,f);break;case "together":wj(b,false,null,null,void 0);break;default:b.memoizedState=null;}return b.child}
	function ij(a,b){0===(b.mode&1)&&null!==a&&(a.alternate=null,b.alternate=null,b.flags|=2);}function Zi(a,b,c){null!==a&&(b.dependencies=a.dependencies);rh|=b.lanes;if(0===(c&b.childLanes))return null;if(null!==a&&b.child!==a.child)throw Error(p(153));if(null!==b.child){a=b.child;c=Pg(a,a.pendingProps);b.child=c;for(c.return=b;null!==a.sibling;)a=a.sibling,c=c.sibling=Pg(a,a.pendingProps),c.return=b;c.sibling=null;}return b.child}
	function yj(a,b,c){switch(b.tag){case 3:kj(b);Ig();break;case 5:Ah(b);break;case 1:Zf(b.type)&&cg(b);break;case 4:yh(b,b.stateNode.containerInfo);break;case 10:var d=b.type._context,e=b.memoizedProps.value;G(Wg,d._currentValue);d._currentValue=e;break;case 13:d=b.memoizedState;if(null!==d){if(null!==d.dehydrated)return G(L,L.current&1),b.flags|=128,null;if(0!==(c&b.child.childLanes))return oj(a,b,c);G(L,L.current&1);a=Zi(a,b,c);return null!==a?a.sibling:null}G(L,L.current&1);break;case 19:d=0!==(c&
	b.childLanes);if(0!==(a.flags&128)){if(d)return xj(a,b,c);b.flags|=128;}e=b.memoizedState;null!==e&&(e.rendering=null,e.tail=null,e.lastEffect=null);G(L,L.current);if(d)break;else return null;case 22:case 23:return b.lanes=0,dj(a,b,c)}return Zi(a,b,c)}var zj,Aj,Bj,Cj;
	zj=function(a,b){for(var c=b.child;null!==c;){if(5===c.tag||6===c.tag)a.appendChild(c.stateNode);else if(4!==c.tag&&null!==c.child){c.child.return=c;c=c.child;continue}if(c===b)break;for(;null===c.sibling;){if(null===c.return||c.return===b)return;c=c.return;}c.sibling.return=c.return;c=c.sibling;}};Aj=function(){};
	Bj=function(a,b,c,d){var e=a.memoizedProps;if(e!==d){a=b.stateNode;xh(uh.current);var f=null;switch(c){case "input":e=Ya(a,e);d=Ya(a,d);f=[];break;case "select":e=A({},e,{value:void 0});d=A({},d,{value:void 0});f=[];break;case "textarea":e=gb(a,e);d=gb(a,d);f=[];break;default:"function"!==typeof e.onClick&&"function"===typeof d.onClick&&(a.onclick=Bf);}ub(c,d);var g;c=null;for(l in e)if(!d.hasOwnProperty(l)&&e.hasOwnProperty(l)&&null!=e[l])if("style"===l){var h=e[l];for(g in h)h.hasOwnProperty(g)&&
	(c||(c={}),c[g]="");}else "dangerouslySetInnerHTML"!==l&&"children"!==l&&"suppressContentEditableWarning"!==l&&"suppressHydrationWarning"!==l&&"autoFocus"!==l&&(ea.hasOwnProperty(l)?f||(f=[]):(f=f||[]).push(l,null));for(l in d){var k=d[l];h=null!=e?e[l]:void 0;if(d.hasOwnProperty(l)&&k!==h&&(null!=k||null!=h))if("style"===l)if(h){for(g in h)!h.hasOwnProperty(g)||k&&k.hasOwnProperty(g)||(c||(c={}),c[g]="");for(g in k)k.hasOwnProperty(g)&&h[g]!==k[g]&&(c||(c={}),c[g]=k[g]);}else c||(f||(f=[]),f.push(l,
	c)),c=k;else "dangerouslySetInnerHTML"===l?(k=k?k.__html:void 0,h=h?h.__html:void 0,null!=k&&h!==k&&(f=f||[]).push(l,k)):"children"===l?"string"!==typeof k&&"number"!==typeof k||(f=f||[]).push(l,""+k):"suppressContentEditableWarning"!==l&&"suppressHydrationWarning"!==l&&(ea.hasOwnProperty(l)?(null!=k&&"onScroll"===l&&D("scroll",a),f||h===k||(f=[])):(f=f||[]).push(l,k));}c&&(f=f||[]).push("style",c);var l=f;if(b.updateQueue=l)b.flags|=4;}};Cj=function(a,b,c,d){c!==d&&(b.flags|=4);};
	function Dj(a,b){if(!I)switch(a.tailMode){case "hidden":b=a.tail;for(var c=null;null!==b;)null!==b.alternate&&(c=b),b=b.sibling;null===c?a.tail=null:c.sibling=null;break;case "collapsed":c=a.tail;for(var d=null;null!==c;)null!==c.alternate&&(d=c),c=c.sibling;null===d?b||null===a.tail?a.tail=null:a.tail.sibling=null:d.sibling=null;}}
	function S(a){var b=null!==a.alternate&&a.alternate.child===a.child,c=0,d=0;if(b)for(var e=a.child;null!==e;)c|=e.lanes|e.childLanes,d|=e.subtreeFlags&14680064,d|=e.flags&14680064,e.return=a,e=e.sibling;else for(e=a.child;null!==e;)c|=e.lanes|e.childLanes,d|=e.subtreeFlags,d|=e.flags,e.return=a,e=e.sibling;a.subtreeFlags|=d;a.childLanes=c;return b}
	function Ej(a,b,c){var d=b.pendingProps;wg(b);switch(b.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return S(b),null;case 1:return Zf(b.type)&&$f(),S(b),null;case 3:d=b.stateNode;zh();E(Wf);E(H);Eh();d.pendingContext&&(d.context=d.pendingContext,d.pendingContext=null);if(null===a||null===a.child)Gg(b)?b.flags|=4:null===a||a.memoizedState.isDehydrated&&0===(b.flags&256)||(b.flags|=1024,null!==zg&&(Fj(zg),zg=null));Aj(a,b);S(b);return null;case 5:Bh(b);var e=xh(wh.current);
	c=b.type;if(null!==a&&null!=b.stateNode)Bj(a,b,c,d,e),a.ref!==b.ref&&(b.flags|=512,b.flags|=2097152);else {if(!d){if(null===b.stateNode)throw Error(p(166));S(b);return null}a=xh(uh.current);if(Gg(b)){d=b.stateNode;c=b.type;var f=b.memoizedProps;d[Of]=b;d[Pf]=f;a=0!==(b.mode&1);switch(c){case "dialog":D("cancel",d);D("close",d);break;case "iframe":case "object":case "embed":D("load",d);break;case "video":case "audio":for(e=0;e<lf.length;e++)D(lf[e],d);break;case "source":D("error",d);break;case "img":case "image":case "link":D("error",
	d);D("load",d);break;case "details":D("toggle",d);break;case "input":Za(d,f);D("invalid",d);break;case "select":d._wrapperState={wasMultiple:!!f.multiple};D("invalid",d);break;case "textarea":hb(d,f),D("invalid",d);}ub(c,f);e=null;for(var g in f)if(f.hasOwnProperty(g)){var h=f[g];"children"===g?"string"===typeof h?d.textContent!==h&&(true!==f.suppressHydrationWarning&&Af(d.textContent,h,a),e=["children",h]):"number"===typeof h&&d.textContent!==""+h&&(true!==f.suppressHydrationWarning&&Af(d.textContent,
	h,a),e=["children",""+h]):ea.hasOwnProperty(g)&&null!=h&&"onScroll"===g&&D("scroll",d);}switch(c){case "input":Va(d);db(d,f,true);break;case "textarea":Va(d);jb(d);break;case "select":case "option":break;default:"function"===typeof f.onClick&&(d.onclick=Bf);}d=e;b.updateQueue=d;null!==d&&(b.flags|=4);}else {g=9===e.nodeType?e:e.ownerDocument;"http://www.w3.org/1999/xhtml"===a&&(a=kb(c));"http://www.w3.org/1999/xhtml"===a?"script"===c?(a=g.createElement("div"),a.innerHTML="<script>\x3c/script>",a=a.removeChild(a.firstChild)):
	"string"===typeof d.is?a=g.createElement(c,{is:d.is}):(a=g.createElement(c),"select"===c&&(g=a,d.multiple?g.multiple=true:d.size&&(g.size=d.size))):a=g.createElementNS(a,c);a[Of]=b;a[Pf]=d;zj(a,b,false,false);b.stateNode=a;a:{g=vb(c,d);switch(c){case "dialog":D("cancel",a);D("close",a);e=d;break;case "iframe":case "object":case "embed":D("load",a);e=d;break;case "video":case "audio":for(e=0;e<lf.length;e++)D(lf[e],a);e=d;break;case "source":D("error",a);e=d;break;case "img":case "image":case "link":D("error",
	a);D("load",a);e=d;break;case "details":D("toggle",a);e=d;break;case "input":Za(a,d);e=Ya(a,d);D("invalid",a);break;case "option":e=d;break;case "select":a._wrapperState={wasMultiple:!!d.multiple};e=A({},d,{value:void 0});D("invalid",a);break;case "textarea":hb(a,d);e=gb(a,d);D("invalid",a);break;default:e=d;}ub(c,e);h=e;for(f in h)if(h.hasOwnProperty(f)){var k=h[f];"style"===f?sb(a,k):"dangerouslySetInnerHTML"===f?(k=k?k.__html:void 0,null!=k&&nb(a,k)):"children"===f?"string"===typeof k?("textarea"!==
	c||""!==k)&&ob(a,k):"number"===typeof k&&ob(a,""+k):"suppressContentEditableWarning"!==f&&"suppressHydrationWarning"!==f&&"autoFocus"!==f&&(ea.hasOwnProperty(f)?null!=k&&"onScroll"===f&&D("scroll",a):null!=k&&ta(a,f,k,g));}switch(c){case "input":Va(a);db(a,d,false);break;case "textarea":Va(a);jb(a);break;case "option":null!=d.value&&a.setAttribute("value",""+Sa(d.value));break;case "select":a.multiple=!!d.multiple;f=d.value;null!=f?fb(a,!!d.multiple,f,false):null!=d.defaultValue&&fb(a,!!d.multiple,d.defaultValue,
	true);break;default:"function"===typeof e.onClick&&(a.onclick=Bf);}switch(c){case "button":case "input":case "select":case "textarea":d=!!d.autoFocus;break a;case "img":d=true;break a;default:d=false;}}d&&(b.flags|=4);}null!==b.ref&&(b.flags|=512,b.flags|=2097152);}S(b);return null;case 6:if(a&&null!=b.stateNode)Cj(a,b,a.memoizedProps,d);else {if("string"!==typeof d&&null===b.stateNode)throw Error(p(166));c=xh(wh.current);xh(uh.current);if(Gg(b)){d=b.stateNode;c=b.memoizedProps;d[Of]=b;if(f=d.nodeValue!==c)if(a=
	xg,null!==a)switch(a.tag){case 3:Af(d.nodeValue,c,0!==(a.mode&1));break;case 5:true!==a.memoizedProps.suppressHydrationWarning&&Af(d.nodeValue,c,0!==(a.mode&1));}f&&(b.flags|=4);}else d=(9===c.nodeType?c:c.ownerDocument).createTextNode(d),d[Of]=b,b.stateNode=d;}S(b);return null;case 13:E(L);d=b.memoizedState;if(null===a||null!==a.memoizedState&&null!==a.memoizedState.dehydrated){if(I&&null!==yg&&0!==(b.mode&1)&&0===(b.flags&128))Hg(),Ig(),b.flags|=98560,f=false;else if(f=Gg(b),null!==d&&null!==d.dehydrated){if(null===
	a){if(!f)throw Error(p(318));f=b.memoizedState;f=null!==f?f.dehydrated:null;if(!f)throw Error(p(317));f[Of]=b;}else Ig(),0===(b.flags&128)&&(b.memoizedState=null),b.flags|=4;S(b);f=false;}else null!==zg&&(Fj(zg),zg=null),f=true;if(!f)return b.flags&65536?b:null}if(0!==(b.flags&128))return b.lanes=c,b;d=null!==d;d!==(null!==a&&null!==a.memoizedState)&&d&&(b.child.flags|=8192,0!==(b.mode&1)&&(null===a||0!==(L.current&1)?0===T&&(T=3):tj()));null!==b.updateQueue&&(b.flags|=4);S(b);return null;case 4:return zh(),
	Aj(a,b),null===a&&sf(b.stateNode.containerInfo),S(b),null;case 10:return ah(b.type._context),S(b),null;case 17:return Zf(b.type)&&$f(),S(b),null;case 19:E(L);f=b.memoizedState;if(null===f)return S(b),null;d=0!==(b.flags&128);g=f.rendering;if(null===g)if(d)Dj(f,false);else {if(0!==T||null!==a&&0!==(a.flags&128))for(a=b.child;null!==a;){g=Ch(a);if(null!==g){b.flags|=128;Dj(f,false);d=g.updateQueue;null!==d&&(b.updateQueue=d,b.flags|=4);b.subtreeFlags=0;d=c;for(c=b.child;null!==c;)f=c,a=d,f.flags&=14680066,
	g=f.alternate,null===g?(f.childLanes=0,f.lanes=a,f.child=null,f.subtreeFlags=0,f.memoizedProps=null,f.memoizedState=null,f.updateQueue=null,f.dependencies=null,f.stateNode=null):(f.childLanes=g.childLanes,f.lanes=g.lanes,f.child=g.child,f.subtreeFlags=0,f.deletions=null,f.memoizedProps=g.memoizedProps,f.memoizedState=g.memoizedState,f.updateQueue=g.updateQueue,f.type=g.type,a=g.dependencies,f.dependencies=null===a?null:{lanes:a.lanes,firstContext:a.firstContext}),c=c.sibling;G(L,L.current&1|2);return b.child}a=
	a.sibling;}null!==f.tail&&B()>Gj&&(b.flags|=128,d=true,Dj(f,false),b.lanes=4194304);}else {if(!d)if(a=Ch(g),null!==a){if(b.flags|=128,d=true,c=a.updateQueue,null!==c&&(b.updateQueue=c,b.flags|=4),Dj(f,true),null===f.tail&&"hidden"===f.tailMode&&!g.alternate&&!I)return S(b),null}else 2*B()-f.renderingStartTime>Gj&&1073741824!==c&&(b.flags|=128,d=true,Dj(f,false),b.lanes=4194304);f.isBackwards?(g.sibling=b.child,b.child=g):(c=f.last,null!==c?c.sibling=g:b.child=g,f.last=g);}if(null!==f.tail)return b=f.tail,f.rendering=
	b,f.tail=b.sibling,f.renderingStartTime=B(),b.sibling=null,c=L.current,G(L,d?c&1|2:c&1),b;S(b);return null;case 22:case 23:return Hj(),d=null!==b.memoizedState,null!==a&&null!==a.memoizedState!==d&&(b.flags|=8192),d&&0!==(b.mode&1)?0!==(fj&1073741824)&&(S(b),b.subtreeFlags&6&&(b.flags|=8192)):S(b),null;case 24:return null;case 25:return null}throw Error(p(156,b.tag));}
	function Ij(a,b){wg(b);switch(b.tag){case 1:return Zf(b.type)&&$f(),a=b.flags,a&65536?(b.flags=a&-65537|128,b):null;case 3:return zh(),E(Wf),E(H),Eh(),a=b.flags,0!==(a&65536)&&0===(a&128)?(b.flags=a&-65537|128,b):null;case 5:return Bh(b),null;case 13:E(L);a=b.memoizedState;if(null!==a&&null!==a.dehydrated){if(null===b.alternate)throw Error(p(340));Ig();}a=b.flags;return a&65536?(b.flags=a&-65537|128,b):null;case 19:return E(L),null;case 4:return zh(),null;case 10:return ah(b.type._context),null;case 22:case 23:return Hj(),
	null;case 24:return null;default:return null}}var Jj=false,U=false,Kj="function"===typeof WeakSet?WeakSet:Set,V=null;function Lj(a,b){var c=a.ref;if(null!==c)if("function"===typeof c)try{c(null);}catch(d){W(a,b,d);}else c.current=null;}function Mj(a,b,c){try{c();}catch(d){W(a,b,d);}}var Nj=false;
	function Oj(a,b){Cf=dd;a=Me();if(Ne(a)){if("selectionStart"in a)var c={start:a.selectionStart,end:a.selectionEnd};else a:{c=(c=a.ownerDocument)&&c.defaultView||window;var d=c.getSelection&&c.getSelection();if(d&&0!==d.rangeCount){c=d.anchorNode;var e=d.anchorOffset,f=d.focusNode;d=d.focusOffset;try{c.nodeType,f.nodeType;}catch(F){c=null;break a}var g=0,h=-1,k=-1,l=0,m=0,q=a,r=null;b:for(;;){for(var y;;){q!==c||0!==e&&3!==q.nodeType||(h=g+e);q!==f||0!==d&&3!==q.nodeType||(k=g+d);3===q.nodeType&&(g+=
	q.nodeValue.length);if(null===(y=q.firstChild))break;r=q;q=y;}for(;;){if(q===a)break b;r===c&&++l===e&&(h=g);r===f&&++m===d&&(k=g);if(null!==(y=q.nextSibling))break;q=r;r=q.parentNode;}q=y;}c=-1===h||-1===k?null:{start:h,end:k};}else c=null;}c=c||{start:0,end:0};}else c=null;Df={focusedElem:a,selectionRange:c};dd=false;for(V=b;null!==V;)if(b=V,a=b.child,0!==(b.subtreeFlags&1028)&&null!==a)a.return=b,V=a;else for(;null!==V;){b=V;try{var n=b.alternate;if(0!==(b.flags&1024))switch(b.tag){case 0:case 11:case 15:break;
	case 1:if(null!==n){var t=n.memoizedProps,J=n.memoizedState,x=b.stateNode,w=x.getSnapshotBeforeUpdate(b.elementType===b.type?t:Ci(b.type,t),J);x.__reactInternalSnapshotBeforeUpdate=w;}break;case 3:var u=b.stateNode.containerInfo;1===u.nodeType?u.textContent="":9===u.nodeType&&u.documentElement&&u.removeChild(u.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(p(163));}}catch(F){W(b,b.return,F);}a=b.sibling;if(null!==a){a.return=b.return;V=a;break}V=b.return;}n=Nj;Nj=false;return n}
	function Pj(a,b,c){var d=b.updateQueue;d=null!==d?d.lastEffect:null;if(null!==d){var e=d=d.next;do{if((e.tag&a)===a){var f=e.destroy;e.destroy=void 0;void 0!==f&&Mj(b,c,f);}e=e.next;}while(e!==d)}}function Qj(a,b){b=b.updateQueue;b=null!==b?b.lastEffect:null;if(null!==b){var c=b=b.next;do{if((c.tag&a)===a){var d=c.create;c.destroy=d();}c=c.next;}while(c!==b)}}function Rj(a){var b=a.ref;if(null!==b){var c=a.stateNode;switch(a.tag){case 5:a=c;break;default:a=c;}"function"===typeof b?b(a):b.current=a;}}
	function Sj(a){var b=a.alternate;null!==b&&(a.alternate=null,Sj(b));a.child=null;a.deletions=null;a.sibling=null;5===a.tag&&(b=a.stateNode,null!==b&&(delete b[Of],delete b[Pf],delete b[of],delete b[Qf],delete b[Rf]));a.stateNode=null;a.return=null;a.dependencies=null;a.memoizedProps=null;a.memoizedState=null;a.pendingProps=null;a.stateNode=null;a.updateQueue=null;}function Tj(a){return 5===a.tag||3===a.tag||4===a.tag}
	function Uj(a){a:for(;;){for(;null===a.sibling;){if(null===a.return||Tj(a.return))return null;a=a.return;}a.sibling.return=a.return;for(a=a.sibling;5!==a.tag&&6!==a.tag&&18!==a.tag;){if(a.flags&2)continue a;if(null===a.child||4===a.tag)continue a;else a.child.return=a,a=a.child;}if(!(a.flags&2))return a.stateNode}}
	function Vj(a,b,c){var d=a.tag;if(5===d||6===d)a=a.stateNode,b?8===c.nodeType?c.parentNode.insertBefore(a,b):c.insertBefore(a,b):(8===c.nodeType?(b=c.parentNode,b.insertBefore(a,c)):(b=c,b.appendChild(a)),c=c._reactRootContainer,null!==c&&void 0!==c||null!==b.onclick||(b.onclick=Bf));else if(4!==d&&(a=a.child,null!==a))for(Vj(a,b,c),a=a.sibling;null!==a;)Vj(a,b,c),a=a.sibling;}
	function Wj(a,b,c){var d=a.tag;if(5===d||6===d)a=a.stateNode,b?c.insertBefore(a,b):c.appendChild(a);else if(4!==d&&(a=a.child,null!==a))for(Wj(a,b,c),a=a.sibling;null!==a;)Wj(a,b,c),a=a.sibling;}var X=null,Xj=false;function Yj(a,b,c){for(c=c.child;null!==c;)Zj(a,b,c),c=c.sibling;}
	function Zj(a,b,c){if(lc&&"function"===typeof lc.onCommitFiberUnmount)try{lc.onCommitFiberUnmount(kc,c);}catch(h){}switch(c.tag){case 5:U||Lj(c,b);case 6:var d=X,e=Xj;X=null;Yj(a,b,c);X=d;Xj=e;null!==X&&(Xj?(a=X,c=c.stateNode,8===a.nodeType?a.parentNode.removeChild(c):a.removeChild(c)):X.removeChild(c.stateNode));break;case 18:null!==X&&(Xj?(a=X,c=c.stateNode,8===a.nodeType?Kf(a.parentNode,c):1===a.nodeType&&Kf(a,c),bd(a)):Kf(X,c.stateNode));break;case 4:d=X;e=Xj;X=c.stateNode.containerInfo;Xj=true;
	Yj(a,b,c);X=d;Xj=e;break;case 0:case 11:case 14:case 15:if(!U&&(d=c.updateQueue,null!==d&&(d=d.lastEffect,null!==d))){e=d=d.next;do{var f=e,g=f.destroy;f=f.tag;void 0!==g&&(0!==(f&2)?Mj(c,b,g):0!==(f&4)&&Mj(c,b,g));e=e.next;}while(e!==d)}Yj(a,b,c);break;case 1:if(!U&&(Lj(c,b),d=c.stateNode,"function"===typeof d.componentWillUnmount))try{d.props=c.memoizedProps,d.state=c.memoizedState,d.componentWillUnmount();}catch(h){W(c,b,h);}Yj(a,b,c);break;case 21:Yj(a,b,c);break;case 22:c.mode&1?(U=(d=U)||null!==
	c.memoizedState,Yj(a,b,c),U=d):Yj(a,b,c);break;default:Yj(a,b,c);}}function ak(a){var b=a.updateQueue;if(null!==b){a.updateQueue=null;var c=a.stateNode;null===c&&(c=a.stateNode=new Kj);b.forEach(function(b){var d=bk.bind(null,a,b);c.has(b)||(c.add(b),b.then(d,d));});}}
	function ck(a,b){var c=b.deletions;if(null!==c)for(var d=0;d<c.length;d++){var e=c[d];try{var f=a,g=b,h=g;a:for(;null!==h;){switch(h.tag){case 5:X=h.stateNode;Xj=!1;break a;case 3:X=h.stateNode.containerInfo;Xj=!0;break a;case 4:X=h.stateNode.containerInfo;Xj=!0;break a}h=h.return;}if(null===X)throw Error(p(160));Zj(f,g,e);X=null;Xj=!1;var k=e.alternate;null!==k&&(k.return=null);e.return=null;}catch(l){W(e,b,l);}}if(b.subtreeFlags&12854)for(b=b.child;null!==b;)dk(b,a),b=b.sibling;}
	function dk(a,b){var c=a.alternate,d=a.flags;switch(a.tag){case 0:case 11:case 14:case 15:ck(b,a);ek(a);if(d&4){try{Pj(3,a,a.return),Qj(3,a);}catch(t){W(a,a.return,t);}try{Pj(5,a,a.return);}catch(t){W(a,a.return,t);}}break;case 1:ck(b,a);ek(a);d&512&&null!==c&&Lj(c,c.return);break;case 5:ck(b,a);ek(a);d&512&&null!==c&&Lj(c,c.return);if(a.flags&32){var e=a.stateNode;try{ob(e,"");}catch(t){W(a,a.return,t);}}if(d&4&&(e=a.stateNode,null!=e)){var f=a.memoizedProps,g=null!==c?c.memoizedProps:f,h=a.type,k=a.updateQueue;
	a.updateQueue=null;if(null!==k)try{"input"===h&&"radio"===f.type&&null!=f.name&&ab(e,f);vb(h,g);var l=vb(h,f);for(g=0;g<k.length;g+=2){var m=k[g],q=k[g+1];"style"===m?sb(e,q):"dangerouslySetInnerHTML"===m?nb(e,q):"children"===m?ob(e,q):ta(e,m,q,l);}switch(h){case "input":bb(e,f);break;case "textarea":ib(e,f);break;case "select":var r=e._wrapperState.wasMultiple;e._wrapperState.wasMultiple=!!f.multiple;var y=f.value;null!=y?fb(e,!!f.multiple,y,!1):r!==!!f.multiple&&(null!=f.defaultValue?fb(e,!!f.multiple,
	f.defaultValue,!0):fb(e,!!f.multiple,f.multiple?[]:"",!1));}e[Pf]=f;}catch(t){W(a,a.return,t);}}break;case 6:ck(b,a);ek(a);if(d&4){if(null===a.stateNode)throw Error(p(162));e=a.stateNode;f=a.memoizedProps;try{e.nodeValue=f;}catch(t){W(a,a.return,t);}}break;case 3:ck(b,a);ek(a);if(d&4&&null!==c&&c.memoizedState.isDehydrated)try{bd(b.containerInfo);}catch(t){W(a,a.return,t);}break;case 4:ck(b,a);ek(a);break;case 13:ck(b,a);ek(a);e=a.child;e.flags&8192&&(f=null!==e.memoizedState,e.stateNode.isHidden=f,!f||
	null!==e.alternate&&null!==e.alternate.memoizedState||(fk=B()));d&4&&ak(a);break;case 22:m=null!==c&&null!==c.memoizedState;a.mode&1?(U=(l=U)||m,ck(b,a),U=l):ck(b,a);ek(a);if(d&8192){l=null!==a.memoizedState;if((a.stateNode.isHidden=l)&&!m&&0!==(a.mode&1))for(V=a,m=a.child;null!==m;){for(q=V=m;null!==V;){r=V;y=r.child;switch(r.tag){case 0:case 11:case 14:case 15:Pj(4,r,r.return);break;case 1:Lj(r,r.return);var n=r.stateNode;if("function"===typeof n.componentWillUnmount){d=r;c=r.return;try{b=d,n.props=
	b.memoizedProps,n.state=b.memoizedState,n.componentWillUnmount();}catch(t){W(d,c,t);}}break;case 5:Lj(r,r.return);break;case 22:if(null!==r.memoizedState){gk(q);continue}}null!==y?(y.return=r,V=y):gk(q);}m=m.sibling;}a:for(m=null,q=a;;){if(5===q.tag){if(null===m){m=q;try{e=q.stateNode,l?(f=e.style,"function"===typeof f.setProperty?f.setProperty("display","none","important"):f.display="none"):(h=q.stateNode,k=q.memoizedProps.style,g=void 0!==k&&null!==k&&k.hasOwnProperty("display")?k.display:null,h.style.display=
	rb("display",g));}catch(t){W(a,a.return,t);}}}else if(6===q.tag){if(null===m)try{q.stateNode.nodeValue=l?"":q.memoizedProps;}catch(t){W(a,a.return,t);}}else if((22!==q.tag&&23!==q.tag||null===q.memoizedState||q===a)&&null!==q.child){q.child.return=q;q=q.child;continue}if(q===a)break a;for(;null===q.sibling;){if(null===q.return||q.return===a)break a;m===q&&(m=null);q=q.return;}m===q&&(m=null);q.sibling.return=q.return;q=q.sibling;}}break;case 19:ck(b,a);ek(a);d&4&&ak(a);break;case 21:break;default:ck(b,
	a),ek(a);}}function ek(a){var b=a.flags;if(b&2){try{a:{for(var c=a.return;null!==c;){if(Tj(c)){var d=c;break a}c=c.return;}throw Error(p(160));}switch(d.tag){case 5:var e=d.stateNode;d.flags&32&&(ob(e,""),d.flags&=-33);var f=Uj(a);Wj(a,f,e);break;case 3:case 4:var g=d.stateNode.containerInfo,h=Uj(a);Vj(a,h,g);break;default:throw Error(p(161));}}catch(k){W(a,a.return,k);}a.flags&=-3;}b&4096&&(a.flags&=-4097);}function hk(a,b,c){V=a;ik(a);}
	function ik(a,b,c){for(var d=0!==(a.mode&1);null!==V;){var e=V,f=e.child;if(22===e.tag&&d){var g=null!==e.memoizedState||Jj;if(!g){var h=e.alternate,k=null!==h&&null!==h.memoizedState||U;h=Jj;var l=U;Jj=g;if((U=k)&&!l)for(V=e;null!==V;)g=V,k=g.child,22===g.tag&&null!==g.memoizedState?jk(e):null!==k?(k.return=g,V=k):jk(e);for(;null!==f;)V=f,ik(f),f=f.sibling;V=e;Jj=h;U=l;}kk(a);}else 0!==(e.subtreeFlags&8772)&&null!==f?(f.return=e,V=f):kk(a);}}
	function kk(a){for(;null!==V;){var b=V;if(0!==(b.flags&8772)){var c=b.alternate;try{if(0!==(b.flags&8772))switch(b.tag){case 0:case 11:case 15:U||Qj(5,b);break;case 1:var d=b.stateNode;if(b.flags&4&&!U)if(null===c)d.componentDidMount();else {var e=b.elementType===b.type?c.memoizedProps:Ci(b.type,c.memoizedProps);d.componentDidUpdate(e,c.memoizedState,d.__reactInternalSnapshotBeforeUpdate);}var f=b.updateQueue;null!==f&&sh(b,f,d);break;case 3:var g=b.updateQueue;if(null!==g){c=null;if(null!==b.child)switch(b.child.tag){case 5:c=
	b.child.stateNode;break;case 1:c=b.child.stateNode;}sh(b,g,c);}break;case 5:var h=b.stateNode;if(null===c&&b.flags&4){c=h;var k=b.memoizedProps;switch(b.type){case "button":case "input":case "select":case "textarea":k.autoFocus&&c.focus();break;case "img":k.src&&(c.src=k.src);}}break;case 6:break;case 4:break;case 12:break;case 13:if(null===b.memoizedState){var l=b.alternate;if(null!==l){var m=l.memoizedState;if(null!==m){var q=m.dehydrated;null!==q&&bd(q);}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;
	default:throw Error(p(163));}U||b.flags&512&&Rj(b);}catch(r){W(b,b.return,r);}}if(b===a){V=null;break}c=b.sibling;if(null!==c){c.return=b.return;V=c;break}V=b.return;}}function gk(a){for(;null!==V;){var b=V;if(b===a){V=null;break}var c=b.sibling;if(null!==c){c.return=b.return;V=c;break}V=b.return;}}
	function jk(a){for(;null!==V;){var b=V;try{switch(b.tag){case 0:case 11:case 15:var c=b.return;try{Qj(4,b);}catch(k){W(b,c,k);}break;case 1:var d=b.stateNode;if("function"===typeof d.componentDidMount){var e=b.return;try{d.componentDidMount();}catch(k){W(b,e,k);}}var f=b.return;try{Rj(b);}catch(k){W(b,f,k);}break;case 5:var g=b.return;try{Rj(b);}catch(k){W(b,g,k);}}}catch(k){W(b,b.return,k);}if(b===a){V=null;break}var h=b.sibling;if(null!==h){h.return=b.return;V=h;break}V=b.return;}}
	var lk=Math.ceil,mk=ua.ReactCurrentDispatcher,nk=ua.ReactCurrentOwner,ok=ua.ReactCurrentBatchConfig,K=0,Q=null,Y=null,Z=0,fj=0,ej=Uf(0),T=0,pk=null,rh=0,qk=0,rk=0,sk=null,tk=null,fk=0,Gj=Infinity,uk=null,Oi=false,Pi=null,Ri=null,vk=false,wk=null,xk=0,yk=0,zk=null,Ak=-1,Bk=0;function R(){return 0!==(K&6)?B():-1!==Ak?Ak:Ak=B()}
	function yi(a){if(0===(a.mode&1))return 1;if(0!==(K&2)&&0!==Z)return Z&-Z;if(null!==Kg.transition)return 0===Bk&&(Bk=yc()),Bk;a=C;if(0!==a)return a;a=window.event;a=void 0===a?16:jd(a.type);return a}function gi(a,b,c,d){if(50<yk)throw yk=0,zk=null,Error(p(185));Ac(a,c,d);if(0===(K&2)||a!==Q)a===Q&&(0===(K&2)&&(qk|=c),4===T&&Ck(a,Z)),Dk(a,d),1===c&&0===K&&0===(b.mode&1)&&(Gj=B()+500,fg&&jg());}
	function Dk(a,b){var c=a.callbackNode;wc(a,b);var d=uc(a,a===Q?Z:0);if(0===d)null!==c&&bc(c),a.callbackNode=null,a.callbackPriority=0;else if(b=d&-d,a.callbackPriority!==b){null!=c&&bc(c);if(1===b)0===a.tag?ig(Ek.bind(null,a)):hg(Ek.bind(null,a)),Jf(function(){0===(K&6)&&jg();}),c=null;else {switch(Dc(d)){case 1:c=fc;break;case 4:c=gc;break;case 16:c=hc;break;case 536870912:c=jc;break;default:c=hc;}c=Fk(c,Gk.bind(null,a));}a.callbackPriority=b;a.callbackNode=c;}}
	function Gk(a,b){Ak=-1;Bk=0;if(0!==(K&6))throw Error(p(327));var c=a.callbackNode;if(Hk()&&a.callbackNode!==c)return null;var d=uc(a,a===Q?Z:0);if(0===d)return null;if(0!==(d&30)||0!==(d&a.expiredLanes)||b)b=Ik(a,d);else {b=d;var e=K;K|=2;var f=Jk();if(Q!==a||Z!==b)uk=null,Gj=B()+500,Kk(a,b);do try{Lk();break}catch(h){Mk(a,h);}while(1);$g();mk.current=f;K=e;null!==Y?b=0:(Q=null,Z=0,b=T);}if(0!==b){2===b&&(e=xc(a),0!==e&&(d=e,b=Nk(a,e)));if(1===b)throw c=pk,Kk(a,0),Ck(a,d),Dk(a,B()),c;if(6===b)Ck(a,d);
	else {e=a.current.alternate;if(0===(d&30)&&!Ok(e)&&(b=Ik(a,d),2===b&&(f=xc(a),0!==f&&(d=f,b=Nk(a,f))),1===b))throw c=pk,Kk(a,0),Ck(a,d),Dk(a,B()),c;a.finishedWork=e;a.finishedLanes=d;switch(b){case 0:case 1:throw Error(p(345));case 2:Pk(a,tk,uk);break;case 3:Ck(a,d);if((d&130023424)===d&&(b=fk+500-B(),10<b)){if(0!==uc(a,0))break;e=a.suspendedLanes;if((e&d)!==d){R();a.pingedLanes|=a.suspendedLanes&e;break}a.timeoutHandle=Ff(Pk.bind(null,a,tk,uk),b);break}Pk(a,tk,uk);break;case 4:Ck(a,d);if((d&4194240)===
	d)break;b=a.eventTimes;for(e=-1;0<d;){var g=31-oc(d);f=1<<g;g=b[g];g>e&&(e=g);d&=~f;}d=e;d=B()-d;d=(120>d?120:480>d?480:1080>d?1080:1920>d?1920:3E3>d?3E3:4320>d?4320:1960*lk(d/1960))-d;if(10<d){a.timeoutHandle=Ff(Pk.bind(null,a,tk,uk),d);break}Pk(a,tk,uk);break;case 5:Pk(a,tk,uk);break;default:throw Error(p(329));}}}Dk(a,B());return a.callbackNode===c?Gk.bind(null,a):null}
	function Nk(a,b){var c=sk;a.current.memoizedState.isDehydrated&&(Kk(a,b).flags|=256);a=Ik(a,b);2!==a&&(b=tk,tk=c,null!==b&&Fj(b));return a}function Fj(a){null===tk?tk=a:tk.push.apply(tk,a);}
	function Ok(a){for(var b=a;;){if(b.flags&16384){var c=b.updateQueue;if(null!==c&&(c=c.stores,null!==c))for(var d=0;d<c.length;d++){var e=c[d],f=e.getSnapshot;e=e.value;try{if(!He(f(),e))return !1}catch(g){return  false}}}c=b.child;if(b.subtreeFlags&16384&&null!==c)c.return=b,b=c;else {if(b===a)break;for(;null===b.sibling;){if(null===b.return||b.return===a)return  true;b=b.return;}b.sibling.return=b.return;b=b.sibling;}}return  true}
	function Ck(a,b){b&=~rk;b&=~qk;a.suspendedLanes|=b;a.pingedLanes&=~b;for(a=a.expirationTimes;0<b;){var c=31-oc(b),d=1<<c;a[c]=-1;b&=~d;}}function Ek(a){if(0!==(K&6))throw Error(p(327));Hk();var b=uc(a,0);if(0===(b&1))return Dk(a,B()),null;var c=Ik(a,b);if(0!==a.tag&&2===c){var d=xc(a);0!==d&&(b=d,c=Nk(a,d));}if(1===c)throw c=pk,Kk(a,0),Ck(a,b),Dk(a,B()),c;if(6===c)throw Error(p(345));a.finishedWork=a.current.alternate;a.finishedLanes=b;Pk(a,tk,uk);Dk(a,B());return null}
	function Qk(a,b){var c=K;K|=1;try{return a(b)}finally{K=c,0===K&&(Gj=B()+500,fg&&jg());}}function Rk(a){null!==wk&&0===wk.tag&&0===(K&6)&&Hk();var b=K;K|=1;var c=ok.transition,d=C;try{if(ok.transition=null,C=1,a)return a()}finally{C=d,ok.transition=c,K=b,0===(K&6)&&jg();}}function Hj(){fj=ej.current;E(ej);}
	function Kk(a,b){a.finishedWork=null;a.finishedLanes=0;var c=a.timeoutHandle;-1!==c&&(a.timeoutHandle=-1,Gf(c));if(null!==Y)for(c=Y.return;null!==c;){var d=c;wg(d);switch(d.tag){case 1:d=d.type.childContextTypes;null!==d&&void 0!==d&&$f();break;case 3:zh();E(Wf);E(H);Eh();break;case 5:Bh(d);break;case 4:zh();break;case 13:E(L);break;case 19:E(L);break;case 10:ah(d.type._context);break;case 22:case 23:Hj();}c=c.return;}Q=a;Y=a=Pg(a.current,null);Z=fj=b;T=0;pk=null;rk=qk=rh=0;tk=sk=null;if(null!==fh){for(b=
	0;b<fh.length;b++)if(c=fh[b],d=c.interleaved,null!==d){c.interleaved=null;var e=d.next,f=c.pending;if(null!==f){var g=f.next;f.next=e;d.next=g;}c.pending=d;}fh=null;}return a}
	function Mk(a,b){do{var c=Y;try{$g();Fh.current=Rh;if(Ih){for(var d=M.memoizedState;null!==d;){var e=d.queue;null!==e&&(e.pending=null);d=d.next;}Ih=!1;}Hh=0;O=N=M=null;Jh=!1;Kh=0;nk.current=null;if(null===c||null===c.return){T=1;pk=b;Y=null;break}a:{var f=a,g=c.return,h=c,k=b;b=Z;h.flags|=32768;if(null!==k&&"object"===typeof k&&"function"===typeof k.then){var l=k,m=h,q=m.tag;if(0===(m.mode&1)&&(0===q||11===q||15===q)){var r=m.alternate;r?(m.updateQueue=r.updateQueue,m.memoizedState=r.memoizedState,
	m.lanes=r.lanes):(m.updateQueue=null,m.memoizedState=null);}var y=Ui(g);if(null!==y){y.flags&=-257;Vi(y,g,h,f,b);y.mode&1&&Si(f,l,b);b=y;k=l;var n=b.updateQueue;if(null===n){var t=new Set;t.add(k);b.updateQueue=t;}else n.add(k);break a}else {if(0===(b&1)){Si(f,l,b);tj();break a}k=Error(p(426));}}else if(I&&h.mode&1){var J=Ui(g);if(null!==J){0===(J.flags&65536)&&(J.flags|=256);Vi(J,g,h,f,b);Jg(Ji(k,h));break a}}f=k=Ji(k,h);4!==T&&(T=2);null===sk?sk=[f]:sk.push(f);f=g;do{switch(f.tag){case 3:f.flags|=65536;
	b&=-b;f.lanes|=b;var x=Ni(f,k,b);ph(f,x);break a;case 1:h=k;var w=f.type,u=f.stateNode;if(0===(f.flags&128)&&("function"===typeof w.getDerivedStateFromError||null!==u&&"function"===typeof u.componentDidCatch&&(null===Ri||!Ri.has(u)))){f.flags|=65536;b&=-b;f.lanes|=b;var F=Qi(f,h,b);ph(f,F);break a}}f=f.return;}while(null!==f)}Sk(c);}catch(na){b=na;Y===c&&null!==c&&(Y=c=c.return);continue}break}while(1)}function Jk(){var a=mk.current;mk.current=Rh;return null===a?Rh:a}
	function tj(){if(0===T||3===T||2===T)T=4;null===Q||0===(rh&268435455)&&0===(qk&268435455)||Ck(Q,Z);}function Ik(a,b){var c=K;K|=2;var d=Jk();if(Q!==a||Z!==b)uk=null,Kk(a,b);do try{Tk();break}catch(e){Mk(a,e);}while(1);$g();K=c;mk.current=d;if(null!==Y)throw Error(p(261));Q=null;Z=0;return T}function Tk(){for(;null!==Y;)Uk(Y);}function Lk(){for(;null!==Y&&!cc();)Uk(Y);}function Uk(a){var b=Vk(a.alternate,a,fj);a.memoizedProps=a.pendingProps;null===b?Sk(a):Y=b;nk.current=null;}
	function Sk(a){var b=a;do{var c=b.alternate;a=b.return;if(0===(b.flags&32768)){if(c=Ej(c,b,fj),null!==c){Y=c;return}}else {c=Ij(c,b);if(null!==c){c.flags&=32767;Y=c;return}if(null!==a)a.flags|=32768,a.subtreeFlags=0,a.deletions=null;else {T=6;Y=null;return}}b=b.sibling;if(null!==b){Y=b;return}Y=b=a;}while(null!==b);0===T&&(T=5);}function Pk(a,b,c){var d=C,e=ok.transition;try{ok.transition=null,C=1,Wk(a,b,c,d);}finally{ok.transition=e,C=d;}return null}
	function Wk(a,b,c,d){do Hk();while(null!==wk);if(0!==(K&6))throw Error(p(327));c=a.finishedWork;var e=a.finishedLanes;if(null===c)return null;a.finishedWork=null;a.finishedLanes=0;if(c===a.current)throw Error(p(177));a.callbackNode=null;a.callbackPriority=0;var f=c.lanes|c.childLanes;Bc(a,f);a===Q&&(Y=Q=null,Z=0);0===(c.subtreeFlags&2064)&&0===(c.flags&2064)||vk||(vk=true,Fk(hc,function(){Hk();return null}));f=0!==(c.flags&15990);if(0!==(c.subtreeFlags&15990)||f){f=ok.transition;ok.transition=null;
	var g=C;C=1;var h=K;K|=4;nk.current=null;Oj(a,c);dk(c,a);Oe(Df);dd=!!Cf;Df=Cf=null;a.current=c;hk(c);dc();K=h;C=g;ok.transition=f;}else a.current=c;vk&&(vk=false,wk=a,xk=e);f=a.pendingLanes;0===f&&(Ri=null);mc(c.stateNode);Dk(a,B());if(null!==b)for(d=a.onRecoverableError,c=0;c<b.length;c++)e=b[c],d(e.value,{componentStack:e.stack,digest:e.digest});if(Oi)throw Oi=false,a=Pi,Pi=null,a;0!==(xk&1)&&0!==a.tag&&Hk();f=a.pendingLanes;0!==(f&1)?a===zk?yk++:(yk=0,zk=a):yk=0;jg();return null}
	function Hk(){if(null!==wk){var a=Dc(xk),b=ok.transition,c=C;try{ok.transition=null;C=16>a?16:a;if(null===wk)var d=!1;else {a=wk;wk=null;xk=0;if(0!==(K&6))throw Error(p(331));var e=K;K|=4;for(V=a.current;null!==V;){var f=V,g=f.child;if(0!==(V.flags&16)){var h=f.deletions;if(null!==h){for(var k=0;k<h.length;k++){var l=h[k];for(V=l;null!==V;){var m=V;switch(m.tag){case 0:case 11:case 15:Pj(8,m,f);}var q=m.child;if(null!==q)q.return=m,V=q;else for(;null!==V;){m=V;var r=m.sibling,y=m.return;Sj(m);if(m===
	l){V=null;break}if(null!==r){r.return=y;V=r;break}V=y;}}}var n=f.alternate;if(null!==n){var t=n.child;if(null!==t){n.child=null;do{var J=t.sibling;t.sibling=null;t=J;}while(null!==t)}}V=f;}}if(0!==(f.subtreeFlags&2064)&&null!==g)g.return=f,V=g;else b:for(;null!==V;){f=V;if(0!==(f.flags&2048))switch(f.tag){case 0:case 11:case 15:Pj(9,f,f.return);}var x=f.sibling;if(null!==x){x.return=f.return;V=x;break b}V=f.return;}}var w=a.current;for(V=w;null!==V;){g=V;var u=g.child;if(0!==(g.subtreeFlags&2064)&&null!==
	u)u.return=g,V=u;else b:for(g=w;null!==V;){h=V;if(0!==(h.flags&2048))try{switch(h.tag){case 0:case 11:case 15:Qj(9,h);}}catch(na){W(h,h.return,na);}if(h===g){V=null;break b}var F=h.sibling;if(null!==F){F.return=h.return;V=F;break b}V=h.return;}}K=e;jg();if(lc&&"function"===typeof lc.onPostCommitFiberRoot)try{lc.onPostCommitFiberRoot(kc,a);}catch(na){}d=!0;}return d}finally{C=c,ok.transition=b;}}return  false}function Xk(a,b,c){b=Ji(c,b);b=Ni(a,b,1);a=nh(a,b,1);b=R();null!==a&&(Ac(a,1,b),Dk(a,b));}
	function W(a,b,c){if(3===a.tag)Xk(a,a,c);else for(;null!==b;){if(3===b.tag){Xk(b,a,c);break}else if(1===b.tag){var d=b.stateNode;if("function"===typeof b.type.getDerivedStateFromError||"function"===typeof d.componentDidCatch&&(null===Ri||!Ri.has(d))){a=Ji(c,a);a=Qi(b,a,1);b=nh(b,a,1);a=R();null!==b&&(Ac(b,1,a),Dk(b,a));break}}b=b.return;}}
	function Ti(a,b,c){var d=a.pingCache;null!==d&&d.delete(b);b=R();a.pingedLanes|=a.suspendedLanes&c;Q===a&&(Z&c)===c&&(4===T||3===T&&(Z&130023424)===Z&&500>B()-fk?Kk(a,0):rk|=c);Dk(a,b);}function Yk(a,b){0===b&&(0===(a.mode&1)?b=1:(b=sc,sc<<=1,0===(sc&130023424)&&(sc=4194304)));var c=R();a=ih(a,b);null!==a&&(Ac(a,b,c),Dk(a,c));}function uj(a){var b=a.memoizedState,c=0;null!==b&&(c=b.retryLane);Yk(a,c);}
	function bk(a,b){var c=0;switch(a.tag){case 13:var d=a.stateNode;var e=a.memoizedState;null!==e&&(c=e.retryLane);break;case 19:d=a.stateNode;break;default:throw Error(p(314));}null!==d&&d.delete(b);Yk(a,c);}var Vk;
	Vk=function(a,b,c){if(null!==a)if(a.memoizedProps!==b.pendingProps||Wf.current)dh=true;else {if(0===(a.lanes&c)&&0===(b.flags&128))return dh=false,yj(a,b,c);dh=0!==(a.flags&131072)?true:false;}else dh=false,I&&0!==(b.flags&1048576)&&ug(b,ng,b.index);b.lanes=0;switch(b.tag){case 2:var d=b.type;ij(a,b);a=b.pendingProps;var e=Yf(b,H.current);ch(b,c);e=Nh(null,b,d,a,e,c);var f=Sh();b.flags|=1;"object"===typeof e&&null!==e&&"function"===typeof e.render&&void 0===e.$$typeof?(b.tag=1,b.memoizedState=null,b.updateQueue=
	null,Zf(d)?(f=true,cg(b)):f=false,b.memoizedState=null!==e.state&&void 0!==e.state?e.state:null,kh(b),e.updater=Ei,b.stateNode=e,e._reactInternals=b,Ii(b,d,a,c),b=jj(null,b,d,true,f,c)):(b.tag=0,I&&f&&vg(b),Xi(null,b,e,c),b=b.child);return b;case 16:d=b.elementType;a:{ij(a,b);a=b.pendingProps;e=d._init;d=e(d._payload);b.type=d;e=b.tag=Zk(d);a=Ci(d,a);switch(e){case 0:b=cj(null,b,d,a,c);break a;case 1:b=hj(null,b,d,a,c);break a;case 11:b=Yi(null,b,d,a,c);break a;case 14:b=$i(null,b,d,Ci(d.type,a),c);break a}throw Error(p(306,
	d,""));}return b;case 0:return d=b.type,e=b.pendingProps,e=b.elementType===d?e:Ci(d,e),cj(a,b,d,e,c);case 1:return d=b.type,e=b.pendingProps,e=b.elementType===d?e:Ci(d,e),hj(a,b,d,e,c);case 3:a:{kj(b);if(null===a)throw Error(p(387));d=b.pendingProps;f=b.memoizedState;e=f.element;lh(a,b);qh(b,d,null,c);var g=b.memoizedState;d=g.element;if(f.isDehydrated)if(f={element:d,isDehydrated:false,cache:g.cache,pendingSuspenseBoundaries:g.pendingSuspenseBoundaries,transitions:g.transitions},b.updateQueue.baseState=
	f,b.memoizedState=f,b.flags&256){e=Ji(Error(p(423)),b);b=lj(a,b,d,c,e);break a}else if(d!==e){e=Ji(Error(p(424)),b);b=lj(a,b,d,c,e);break a}else for(yg=Lf(b.stateNode.containerInfo.firstChild),xg=b,I=true,zg=null,c=Vg(b,null,d,c),b.child=c;c;)c.flags=c.flags&-3|4096,c=c.sibling;else {Ig();if(d===e){b=Zi(a,b,c);break a}Xi(a,b,d,c);}b=b.child;}return b;case 5:return Ah(b),null===a&&Eg(b),d=b.type,e=b.pendingProps,f=null!==a?a.memoizedProps:null,g=e.children,Ef(d,e)?g=null:null!==f&&Ef(d,f)&&(b.flags|=32),
	gj(a,b),Xi(a,b,g,c),b.child;case 6:return null===a&&Eg(b),null;case 13:return oj(a,b,c);case 4:return yh(b,b.stateNode.containerInfo),d=b.pendingProps,null===a?b.child=Ug(b,null,d,c):Xi(a,b,d,c),b.child;case 11:return d=b.type,e=b.pendingProps,e=b.elementType===d?e:Ci(d,e),Yi(a,b,d,e,c);case 7:return Xi(a,b,b.pendingProps,c),b.child;case 8:return Xi(a,b,b.pendingProps.children,c),b.child;case 12:return Xi(a,b,b.pendingProps.children,c),b.child;case 10:a:{d=b.type._context;e=b.pendingProps;f=b.memoizedProps;
	g=e.value;G(Wg,d._currentValue);d._currentValue=g;if(null!==f)if(He(f.value,g)){if(f.children===e.children&&!Wf.current){b=Zi(a,b,c);break a}}else for(f=b.child,null!==f&&(f.return=b);null!==f;){var h=f.dependencies;if(null!==h){g=f.child;for(var k=h.firstContext;null!==k;){if(k.context===d){if(1===f.tag){k=mh(-1,c&-c);k.tag=2;var l=f.updateQueue;if(null!==l){l=l.shared;var m=l.pending;null===m?k.next=k:(k.next=m.next,m.next=k);l.pending=k;}}f.lanes|=c;k=f.alternate;null!==k&&(k.lanes|=c);bh(f.return,
	c,b);h.lanes|=c;break}k=k.next;}}else if(10===f.tag)g=f.type===b.type?null:f.child;else if(18===f.tag){g=f.return;if(null===g)throw Error(p(341));g.lanes|=c;h=g.alternate;null!==h&&(h.lanes|=c);bh(g,c,b);g=f.sibling;}else g=f.child;if(null!==g)g.return=f;else for(g=f;null!==g;){if(g===b){g=null;break}f=g.sibling;if(null!==f){f.return=g.return;g=f;break}g=g.return;}f=g;}Xi(a,b,e.children,c);b=b.child;}return b;case 9:return e=b.type,d=b.pendingProps.children,ch(b,c),e=eh(e),d=d(e),b.flags|=1,Xi(a,b,d,c),
	b.child;case 14:return d=b.type,e=Ci(d,b.pendingProps),e=Ci(d.type,e),$i(a,b,d,e,c);case 15:return bj(a,b,b.type,b.pendingProps,c);case 17:return d=b.type,e=b.pendingProps,e=b.elementType===d?e:Ci(d,e),ij(a,b),b.tag=1,Zf(d)?(a=true,cg(b)):a=false,ch(b,c),Gi(b,d,e),Ii(b,d,e,c),jj(null,b,d,true,a,c);case 19:return xj(a,b,c);case 22:return dj(a,b,c)}throw Error(p(156,b.tag));};function Fk(a,b){return ac(a,b)}
	function $k(a,b,c,d){this.tag=a;this.key=c;this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null;this.index=0;this.ref=null;this.pendingProps=b;this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null;this.mode=d;this.subtreeFlags=this.flags=0;this.deletions=null;this.childLanes=this.lanes=0;this.alternate=null;}function Bg(a,b,c,d){return new $k(a,b,c,d)}function aj(a){a=a.prototype;return !(!a||!a.isReactComponent)}
	function Zk(a){if("function"===typeof a)return aj(a)?1:0;if(void 0!==a&&null!==a){a=a.$$typeof;if(a===Da)return 11;if(a===Ga)return 14}return 2}
	function Pg(a,b){var c=a.alternate;null===c?(c=Bg(a.tag,b,a.key,a.mode),c.elementType=a.elementType,c.type=a.type,c.stateNode=a.stateNode,c.alternate=a,a.alternate=c):(c.pendingProps=b,c.type=a.type,c.flags=0,c.subtreeFlags=0,c.deletions=null);c.flags=a.flags&14680064;c.childLanes=a.childLanes;c.lanes=a.lanes;c.child=a.child;c.memoizedProps=a.memoizedProps;c.memoizedState=a.memoizedState;c.updateQueue=a.updateQueue;b=a.dependencies;c.dependencies=null===b?null:{lanes:b.lanes,firstContext:b.firstContext};
	c.sibling=a.sibling;c.index=a.index;c.ref=a.ref;return c}
	function Rg(a,b,c,d,e,f){var g=2;d=a;if("function"===typeof a)aj(a)&&(g=1);else if("string"===typeof a)g=5;else a:switch(a){case ya:return Tg(c.children,e,f,b);case za:g=8;e|=8;break;case Aa:return a=Bg(12,c,b,e|2),a.elementType=Aa,a.lanes=f,a;case Ea:return a=Bg(13,c,b,e),a.elementType=Ea,a.lanes=f,a;case Fa:return a=Bg(19,c,b,e),a.elementType=Fa,a.lanes=f,a;case Ia:return pj(c,e,f,b);default:if("object"===typeof a&&null!==a)switch(a.$$typeof){case Ba:g=10;break a;case Ca:g=9;break a;case Da:g=11;
	break a;case Ga:g=14;break a;case Ha:g=16;d=null;break a}throw Error(p(130,null==a?a:typeof a,""));}b=Bg(g,c,b,e);b.elementType=a;b.type=d;b.lanes=f;return b}function Tg(a,b,c,d){a=Bg(7,a,d,b);a.lanes=c;return a}function pj(a,b,c,d){a=Bg(22,a,d,b);a.elementType=Ia;a.lanes=c;a.stateNode={isHidden:false};return a}function Qg(a,b,c){a=Bg(6,a,null,b);a.lanes=c;return a}
	function Sg(a,b,c){b=Bg(4,null!==a.children?a.children:[],a.key,b);b.lanes=c;b.stateNode={containerInfo:a.containerInfo,pendingChildren:null,implementation:a.implementation};return b}
	function al(a,b,c,d,e){this.tag=b;this.containerInfo=a;this.finishedWork=this.pingCache=this.current=this.pendingChildren=null;this.timeoutHandle=-1;this.callbackNode=this.pendingContext=this.context=null;this.callbackPriority=0;this.eventTimes=zc(0);this.expirationTimes=zc(-1);this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0;this.entanglements=zc(0);this.identifierPrefix=d;this.onRecoverableError=e;this.mutableSourceEagerHydrationData=
	null;}function bl(a,b,c,d,e,f,g,h,k){a=new al(a,b,c,h,k);1===b?(b=1,true===f&&(b|=8)):b=0;f=Bg(3,null,null,b);a.current=f;f.stateNode=a;f.memoizedState={element:d,isDehydrated:c,cache:null,transitions:null,pendingSuspenseBoundaries:null};kh(f);return a}function cl(a,b,c){var d=3<arguments.length&&void 0!==arguments[3]?arguments[3]:null;return {$$typeof:wa,key:null==d?null:""+d,children:a,containerInfo:b,implementation:c}}
	function dl(a){if(!a)return Vf;a=a._reactInternals;a:{if(Vb(a)!==a||1!==a.tag)throw Error(p(170));var b=a;do{switch(b.tag){case 3:b=b.stateNode.context;break a;case 1:if(Zf(b.type)){b=b.stateNode.__reactInternalMemoizedMergedChildContext;break a}}b=b.return;}while(null!==b);throw Error(p(171));}if(1===a.tag){var c=a.type;if(Zf(c))return bg(a,c,b)}return b}
	function el(a,b,c,d,e,f,g,h,k){a=bl(c,d,true,a,e,f,g,h,k);a.context=dl(null);c=a.current;d=R();e=yi(c);f=mh(d,e);f.callback=void 0!==b&&null!==b?b:null;nh(c,f,e);a.current.lanes=e;Ac(a,e,d);Dk(a,d);return a}function fl(a,b,c,d){var e=b.current,f=R(),g=yi(e);c=dl(c);null===b.context?b.context=c:b.pendingContext=c;b=mh(f,g);b.payload={element:a};d=void 0===d?null:d;null!==d&&(b.callback=d);a=nh(e,b,g);null!==a&&(gi(a,e,g,f),oh(a,e,g));return g}
	function gl(a){a=a.current;if(!a.child)return null;switch(a.child.tag){case 5:return a.child.stateNode;default:return a.child.stateNode}}function hl(a,b){a=a.memoizedState;if(null!==a&&null!==a.dehydrated){var c=a.retryLane;a.retryLane=0!==c&&c<b?c:b;}}function il(a,b){hl(a,b);(a=a.alternate)&&hl(a,b);}function jl(){return null}var kl="function"===typeof reportError?reportError:function(a){console.error(a);};function ll(a){this._internalRoot=a;}
	ml.prototype.render=ll.prototype.render=function(a){var b=this._internalRoot;if(null===b)throw Error(p(409));fl(a,b,null,null);};ml.prototype.unmount=ll.prototype.unmount=function(){var a=this._internalRoot;if(null!==a){this._internalRoot=null;var b=a.containerInfo;Rk(function(){fl(null,a,null,null);});b[uf]=null;}};function ml(a){this._internalRoot=a;}
	ml.prototype.unstable_scheduleHydration=function(a){if(a){var b=Hc();a={blockedOn:null,target:a,priority:b};for(var c=0;c<Qc.length&&0!==b&&b<Qc[c].priority;c++);Qc.splice(c,0,a);0===c&&Vc(a);}};function nl(a){return !(!a||1!==a.nodeType&&9!==a.nodeType&&11!==a.nodeType)}function ol(a){return !(!a||1!==a.nodeType&&9!==a.nodeType&&11!==a.nodeType&&(8!==a.nodeType||" react-mount-point-unstable "!==a.nodeValue))}function pl(){}
	function ql(a,b,c,d,e){if(e){if("function"===typeof d){var f=d;d=function(){var a=gl(g);f.call(a);};}var g=el(b,d,a,0,null,false,false,"",pl);a._reactRootContainer=g;a[uf]=g.current;sf(8===a.nodeType?a.parentNode:a);Rk();return g}for(;e=a.lastChild;)a.removeChild(e);if("function"===typeof d){var h=d;d=function(){var a=gl(k);h.call(a);};}var k=bl(a,0,false,null,null,false,false,"",pl);a._reactRootContainer=k;a[uf]=k.current;sf(8===a.nodeType?a.parentNode:a);Rk(function(){fl(b,k,c,d);});return k}
	function rl(a,b,c,d,e){var f=c._reactRootContainer;if(f){var g=f;if("function"===typeof e){var h=e;e=function(){var a=gl(g);h.call(a);};}fl(b,g,a,e);}else g=ql(c,b,a,e,d);return gl(g)}Ec=function(a){switch(a.tag){case 3:var b=a.stateNode;if(b.current.memoizedState.isDehydrated){var c=tc(b.pendingLanes);0!==c&&(Cc(b,c|1),Dk(b,B()),0===(K&6)&&(Gj=B()+500,jg()));}break;case 13:Rk(function(){var b=ih(a,1);if(null!==b){var c=R();gi(b,a,1,c);}}),il(a,1);}};
	Fc=function(a){if(13===a.tag){var b=ih(a,134217728);if(null!==b){var c=R();gi(b,a,134217728,c);}il(a,134217728);}};Gc=function(a){if(13===a.tag){var b=yi(a),c=ih(a,b);if(null!==c){var d=R();gi(c,a,b,d);}il(a,b);}};Hc=function(){return C};Ic=function(a,b){var c=C;try{return C=a,b()}finally{C=c;}};
	yb=function(a,b,c){switch(b){case "input":bb(a,c);b=c.name;if("radio"===c.type&&null!=b){for(c=a;c.parentNode;)c=c.parentNode;c=c.querySelectorAll("input[name="+JSON.stringify(""+b)+'][type="radio"]');for(b=0;b<c.length;b++){var d=c[b];if(d!==a&&d.form===a.form){var e=Db(d);if(!e)throw Error(p(90));Wa(d);bb(d,e);}}}break;case "textarea":ib(a,c);break;case "select":b=c.value,null!=b&&fb(a,!!c.multiple,b,false);}};Gb=Qk;Hb=Rk;
	var sl={usingClientEntryPoint:false,Events:[Cb,ue,Db,Eb,Fb,Qk]},tl={findFiberByHostInstance:Wc,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"};
	var ul={bundleType:tl.bundleType,version:tl.version,rendererPackageName:tl.rendererPackageName,rendererConfig:tl.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:ua.ReactCurrentDispatcher,findHostInstanceByFiber:function(a){a=Zb(a);return null===a?null:a.stateNode},findFiberByHostInstance:tl.findFiberByHostInstance||
	jl,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if("undefined"!==typeof __REACT_DEVTOOLS_GLOBAL_HOOK__){var vl=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!vl.isDisabled&&vl.supportsFiber)try{kc=vl.inject(ul),lc=vl;}catch(a){}}reactDom_production_min.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=sl;
	reactDom_production_min.createPortal=function(a,b){var c=2<arguments.length&&void 0!==arguments[2]?arguments[2]:null;if(!nl(b))throw Error(p(200));return cl(a,b,null,c)};reactDom_production_min.createRoot=function(a,b){if(!nl(a))throw Error(p(299));var c=false,d="",e=kl;null!==b&&void 0!==b&&(true===b.unstable_strictMode&&(c=true),void 0!==b.identifierPrefix&&(d=b.identifierPrefix),void 0!==b.onRecoverableError&&(e=b.onRecoverableError));b=bl(a,1,false,null,null,c,false,d,e);a[uf]=b.current;sf(8===a.nodeType?a.parentNode:a);return new ll(b)};
	reactDom_production_min.findDOMNode=function(a){if(null==a)return null;if(1===a.nodeType)return a;var b=a._reactInternals;if(void 0===b){if("function"===typeof a.render)throw Error(p(188));a=Object.keys(a).join(",");throw Error(p(268,a));}a=Zb(b);a=null===a?null:a.stateNode;return a};reactDom_production_min.flushSync=function(a){return Rk(a)};reactDom_production_min.hydrate=function(a,b,c){if(!ol(b))throw Error(p(200));return rl(null,a,b,true,c)};
	reactDom_production_min.hydrateRoot=function(a,b,c){if(!nl(a))throw Error(p(405));var d=null!=c&&c.hydratedSources||null,e=false,f="",g=kl;null!==c&&void 0!==c&&(true===c.unstable_strictMode&&(e=true),void 0!==c.identifierPrefix&&(f=c.identifierPrefix),void 0!==c.onRecoverableError&&(g=c.onRecoverableError));b=el(b,null,a,1,null!=c?c:null,e,false,f,g);a[uf]=b.current;sf(a);if(d)for(a=0;a<d.length;a++)c=d[a],e=c._getVersion,e=e(c._source),null==b.mutableSourceEagerHydrationData?b.mutableSourceEagerHydrationData=[c,e]:b.mutableSourceEagerHydrationData.push(c,
	e);return new ml(b)};reactDom_production_min.render=function(a,b,c){if(!ol(b))throw Error(p(200));return rl(null,a,b,false,c)};reactDom_production_min.unmountComponentAtNode=function(a){if(!ol(a))throw Error(p(40));return a._reactRootContainer?(Rk(function(){rl(null,null,a,!1,function(){a._reactRootContainer=null;a[uf]=null;});}),true):false};reactDom_production_min.unstable_batchedUpdates=Qk;
	reactDom_production_min.unstable_renderSubtreeIntoContainer=function(a,b,c,d){if(!ol(c))throw Error(p(200));if(null==a||void 0===a._reactInternals)throw Error(p(38));return rl(a,b,c,false,d)};reactDom_production_min.version="18.3.1-next-f1338f8080-20240426";
	return reactDom_production_min;
}var hasRequiredReactDom;

function requireReactDom () {
	if (hasRequiredReactDom) return reactDom.exports;
	hasRequiredReactDom = 1;

	function checkDCE() {
	  /* global __REACT_DEVTOOLS_GLOBAL_HOOK__ */
	  if (
	    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === 'undefined' ||
	    typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== 'function'
	  ) {
	    return;
	  }
	  try {
	    // Verify that the code above has been dead code eliminated (DCE'd).
	    __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
	  } catch (err) {
	    // DevTools shouldn't crash React, no matter what.
	    // We should still report in case we break this code.
	    console.error(err);
	  }
	}

	{
	  // DCE check should happen before ReactDOM bundle executes so that
	  // DevTools can report bad minification during injection.
	  checkDCE();
	  reactDom.exports = requireReactDom_production_min();
	}
	return reactDom.exports;
}var hasRequiredClient;

function requireClient () {
	if (hasRequiredClient) return client;
	hasRequiredClient = 1;

	var m = requireReactDom();
	{
	  client.createRoot = m.createRoot;
	  client.hydrateRoot = m.hydrateRoot;
	}
	return client;
}var clientExports = requireClient();/**
 * marked v15.0.12 - a markdown parser
 * Copyright (c) 2011-2025, Christopher Jeffrey. (MIT Licensed)
 * https://github.com/markedjs/marked
 */

/**
 * DO NOT EDIT THIS FILE
 * The code in this file is generated from files in ./src/
 */


// src/defaults.ts
function _getDefaults() {
  return {
    async: false,
    breaks: false,
    extensions: null,
    gfm: true,
    hooks: null,
    pedantic: false,
    renderer: null,
    silent: false,
    tokenizer: null,
    walkTokens: null
  };
}
var _defaults = _getDefaults();
function changeDefaults(newDefaults) {
  _defaults = newDefaults;
}

// src/rules.ts
var noopTest = { exec: () => null };
function edit(regex, opt = "") {
  let source = typeof regex === "string" ? regex : regex.source;
  const obj = {
    replace: (name, val) => {
      let valSource = typeof val === "string" ? val : val.source;
      valSource = valSource.replace(other.caret, "$1");
      source = source.replace(name, valSource);
      return obj;
    },
    getRegex: () => {
      return new RegExp(source, opt);
    }
  };
  return obj;
}
var other = {
  codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
  outputLinkReplace: /\\([\[\]])/g,
  indentCodeCompensation: /^(\s+)(?:```)/,
  beginningSpace: /^\s+/,
  endingHash: /#$/,
  startingSpaceChar: /^ /,
  endingSpaceChar: / $/,
  nonSpaceChar: /[^ ]/,
  newLineCharGlobal: /\n/g,
  tabCharGlobal: /\t/g,
  multipleSpaceGlobal: /\s+/g,
  blankLine: /^[ \t]*$/,
  doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
  blockquoteStart: /^ {0,3}>/,
  blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
  blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
  listReplaceTabs: /^\t+/,
  listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
  listIsTask: /^\[[ xX]\] /,
  listReplaceTask: /^\[[ xX]\] +/,
  anyLine: /\n.*\n/,
  hrefBrackets: /^<(.*)>$/,
  tableDelimiter: /[:|]/,
  tableAlignChars: /^\||\| *$/g,
  tableRowBlankLine: /\n[ \t]*$/,
  tableAlignRight: /^ *-+: *$/,
  tableAlignCenter: /^ *:-+: *$/,
  tableAlignLeft: /^ *:-+ *$/,
  startATag: /^<a /i,
  endATag: /^<\/a>/i,
  startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
  endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
  startAngleBracket: /^</,
  endAngleBracket: />$/,
  pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
  unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
  escapeTest: /[&<>"']/,
  escapeReplace: /[&<>"']/g,
  escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
  escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
  unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,
  caret: /(^|[^\[])\^/g,
  percentDecode: /%25/g,
  findPipe: /\|/g,
  splitPipe: / \|/,
  slashPipe: /\\\|/g,
  carriageReturn: /\r\n|\r/g,
  spaceLine: /^ +$/gm,
  notSpaceStart: /^\S*/,
  endingNewline: /\n$/,
  listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
  nextBulletRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
  hrRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
  fencesBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:\`\`\`|~~~)`),
  headingBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}#`),
  htmlBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}<(?:[a-z].*>|!--)`, "i")
};
var newline = /^(?:[ \t]*(?:\n|$))+/;
var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var bullet = /(?:[*+-]|\d{1,9}[.)])/;
var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var lheading = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var lheadingGfm = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
var blockText = /^[^\n]+/;
var _blockLabel = /(?!\s*\])(?:\\.|[^\[\]\\])+/;
var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var list = edit(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var html$2 = edit(
  "^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))",
  "i"
).replace("comment", _comment).replace("tag", _tag).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var paragraph = edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockquote = edit(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", paragraph).getRegex();
var blockNormal = {
  blockquote,
  code: blockCode,
  def,
  fences,
  heading,
  hr,
  html: html$2,
  lheading,
  list,
  newline,
  paragraph,
  table: noopTest,
  text: blockText
};
var gfmTable = edit(
  "^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)"
).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockGfm = {
  ...blockNormal,
  lheading: lheadingGfm,
  table: gfmTable,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", gfmTable).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex()
};
var blockPedantic = {
  ...blockNormal,
  html: edit(
    `^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`
  ).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
  heading: /^(#{1,6})(.*)(?:\n+|$)/,
  fences: noopTest,
  // fences not supported
  lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("lheading", lheading).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
};
var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var br = /^( {2,}|\\)\n(?!\s*$)/;
var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var _punctuation = /[\p{P}\p{S}]/u;
var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
var blockSkip = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g;
var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;
var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimUnd = edit(
  "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)",
  "gu"
).replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var anyPunctuation = edit(/\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
var autolink = edit(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
var tag = edit(
  "^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>"
).replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var _inlineLabel = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
var link = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
var reflinkSearch = edit("reflink|nolink(?!\\()", "g").replace("reflink", reflink).replace("nolink", nolink).getRegex();
var inlineNormal = {
  _backpedal: noopTest,
  // only used for GFM url
  anyPunctuation,
  autolink,
  blockSkip,
  br,
  code: inlineCode,
  del: noopTest,
  emStrongLDelim,
  emStrongRDelimAst,
  emStrongRDelimUnd,
  escape,
  link,
  nolink,
  punctuation,
  reflink,
  reflinkSearch,
  tag,
  text: inlineText,
  url: noopTest
};
var inlinePedantic = {
  ...inlineNormal,
  link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
  reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
};
var inlineGfm = {
  ...inlineNormal,
  emStrongRDelimAst: emStrongRDelimAstGfm,
  emStrongLDelim: emStrongLDelimGfm,
  url: edit(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
  _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
  del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
  text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
};
var inlineBreaks = {
  ...inlineGfm,
  br: edit(br).replace("{2,}", "*").getRegex(),
  text: edit(inlineGfm.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
};
var block = {
  normal: blockNormal,
  gfm: blockGfm,
  pedantic: blockPedantic
};
var inline = {
  normal: inlineNormal,
  gfm: inlineGfm,
  breaks: inlineBreaks,
  pedantic: inlinePedantic
};

// src/helpers.ts
var escapeReplacements = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
var getEscapeReplacement = (ch) => escapeReplacements[ch];
function escape2(html2, encode) {
  if (encode) {
    if (other.escapeTest.test(html2)) {
      return html2.replace(other.escapeReplace, getEscapeReplacement);
    }
  } else {
    if (other.escapeTestNoEncode.test(html2)) {
      return html2.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
    }
  }
  return html2;
}
function cleanUrl(href) {
  try {
    href = encodeURI(href).replace(other.percentDecode, "%");
  } catch {
    return null;
  }
  return href;
}
function splitCells(tableRow, count) {
  const row = tableRow.replace(other.findPipe, (match, offset, str) => {
    let escaped = false;
    let curr = offset;
    while (--curr >= 0 && str[curr] === "\\") escaped = !escaped;
    if (escaped) {
      return "|";
    } else {
      return " |";
    }
  }), cells = row.split(other.splitPipe);
  let i = 0;
  if (!cells[0].trim()) {
    cells.shift();
  }
  if (cells.length > 0 && !cells.at(-1)?.trim()) {
    cells.pop();
  }
  if (count) {
    if (cells.length > count) {
      cells.splice(count);
    } else {
      while (cells.length < count) cells.push("");
    }
  }
  for (; i < cells.length; i++) {
    cells[i] = cells[i].trim().replace(other.slashPipe, "|");
  }
  return cells;
}
function rtrim(str, c, invert) {
  const l = str.length;
  if (l === 0) {
    return "";
  }
  let suffLen = 0;
  while (suffLen < l) {
    const currChar = str.charAt(l - suffLen - 1);
    if (currChar === c && true) {
      suffLen++;
    } else {
      break;
    }
  }
  return str.slice(0, l - suffLen);
}
function findClosingBracket(str, b) {
  if (str.indexOf(b[1]) === -1) {
    return -1;
  }
  let level = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "\\") {
      i++;
    } else if (str[i] === b[0]) {
      level++;
    } else if (str[i] === b[1]) {
      level--;
      if (level < 0) {
        return i;
      }
    }
  }
  if (level > 0) {
    return -2;
  }
  return -1;
}

// src/Tokenizer.ts
function outputLink(cap, link2, raw, lexer2, rules) {
  const href = link2.href;
  const title = link2.title || null;
  const text = cap[1].replace(rules.other.outputLinkReplace, "$1");
  lexer2.state.inLink = true;
  const token = {
    type: cap[0].charAt(0) === "!" ? "image" : "link",
    raw,
    href,
    title,
    text,
    tokens: lexer2.inlineTokens(text)
  };
  lexer2.state.inLink = false;
  return token;
}
function indentCodeCompensation(raw, text, rules) {
  const matchIndentToCode = raw.match(rules.other.indentCodeCompensation);
  if (matchIndentToCode === null) {
    return text;
  }
  const indentToCode = matchIndentToCode[1];
  return text.split("\n").map((node) => {
    const matchIndentInNode = node.match(rules.other.beginningSpace);
    if (matchIndentInNode === null) {
      return node;
    }
    const [indentInNode] = matchIndentInNode;
    if (indentInNode.length >= indentToCode.length) {
      return node.slice(indentToCode.length);
    }
    return node;
  }).join("\n");
}
var _Tokenizer = class {
  options;
  rules;
  // set by the lexer
  lexer;
  // set by the lexer
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  space(src) {
    const cap = this.rules.block.newline.exec(src);
    if (cap && cap[0].length > 0) {
      return {
        type: "space",
        raw: cap[0]
      };
    }
  }
  code(src) {
    const cap = this.rules.block.code.exec(src);
    if (cap) {
      const text = cap[0].replace(this.rules.other.codeRemoveIndent, "");
      return {
        type: "code",
        raw: cap[0],
        codeBlockStyle: "indented",
        text: !this.options.pedantic ? rtrim(text, "\n") : text
      };
    }
  }
  fences(src) {
    const cap = this.rules.block.fences.exec(src);
    if (cap) {
      const raw = cap[0];
      const text = indentCodeCompensation(raw, cap[3] || "", this.rules);
      return {
        type: "code",
        raw,
        lang: cap[2] ? cap[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : cap[2],
        text
      };
    }
  }
  heading(src) {
    const cap = this.rules.block.heading.exec(src);
    if (cap) {
      let text = cap[2].trim();
      if (this.rules.other.endingHash.test(text)) {
        const trimmed = rtrim(text, "#");
        if (this.options.pedantic) {
          text = trimmed.trim();
        } else if (!trimmed || this.rules.other.endingSpaceChar.test(trimmed)) {
          text = trimmed.trim();
        }
      }
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[1].length,
        text,
        tokens: this.lexer.inline(text)
      };
    }
  }
  hr(src) {
    const cap = this.rules.block.hr.exec(src);
    if (cap) {
      return {
        type: "hr",
        raw: rtrim(cap[0], "\n")
      };
    }
  }
  blockquote(src) {
    const cap = this.rules.block.blockquote.exec(src);
    if (cap) {
      let lines = rtrim(cap[0], "\n").split("\n");
      let raw = "";
      let text = "";
      const tokens = [];
      while (lines.length > 0) {
        let inBlockquote = false;
        const currentLines = [];
        let i;
        for (i = 0; i < lines.length; i++) {
          if (this.rules.other.blockquoteStart.test(lines[i])) {
            currentLines.push(lines[i]);
            inBlockquote = true;
          } else if (!inBlockquote) {
            currentLines.push(lines[i]);
          } else {
            break;
          }
        }
        lines = lines.slice(i);
        const currentRaw = currentLines.join("\n");
        const currentText = currentRaw.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
        raw = raw ? `${raw}
${currentRaw}` : currentRaw;
        text = text ? `${text}
${currentText}` : currentText;
        const top = this.lexer.state.top;
        this.lexer.state.top = true;
        this.lexer.blockTokens(currentText, tokens, true);
        this.lexer.state.top = top;
        if (lines.length === 0) {
          break;
        }
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "code") {
          break;
        } else if (lastToken?.type === "blockquote") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines.join("\n");
          const newToken = this.blockquote(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
          text = text.substring(0, text.length - oldToken.text.length) + newToken.text;
          break;
        } else if (lastToken?.type === "list") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines.join("\n");
          const newToken = this.list(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
          text = text.substring(0, text.length - oldToken.raw.length) + newToken.raw;
          lines = newText.substring(tokens.at(-1).raw.length).split("\n");
          continue;
        }
      }
      return {
        type: "blockquote",
        raw,
        tokens,
        text
      };
    }
  }
  list(src) {
    let cap = this.rules.block.list.exec(src);
    if (cap) {
      let bull = cap[1].trim();
      const isordered = bull.length > 1;
      const list2 = {
        type: "list",
        raw: "",
        ordered: isordered,
        start: isordered ? +bull.slice(0, -1) : "",
        loose: false,
        items: []
      };
      bull = isordered ? `\\d{1,9}\\${bull.slice(-1)}` : `\\${bull}`;
      if (this.options.pedantic) {
        bull = isordered ? bull : "[*+-]";
      }
      const itemRegex = this.rules.other.listItemRegex(bull);
      let endsWithBlankLine = false;
      while (src) {
        let endEarly = false;
        let raw = "";
        let itemContents = "";
        if (!(cap = itemRegex.exec(src))) {
          break;
        }
        if (this.rules.block.hr.test(src)) {
          break;
        }
        raw = cap[0];
        src = src.substring(raw.length);
        let line = cap[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (t) => " ".repeat(3 * t.length));
        let nextLine = src.split("\n", 1)[0];
        let blankLine = !line.trim();
        let indent = 0;
        if (this.options.pedantic) {
          indent = 2;
          itemContents = line.trimStart();
        } else if (blankLine) {
          indent = cap[1].length + 1;
        } else {
          indent = cap[2].search(this.rules.other.nonSpaceChar);
          indent = indent > 4 ? 1 : indent;
          itemContents = line.slice(indent);
          indent += cap[1].length;
        }
        if (blankLine && this.rules.other.blankLine.test(nextLine)) {
          raw += nextLine + "\n";
          src = src.substring(nextLine.length + 1);
          endEarly = true;
        }
        if (!endEarly) {
          const nextBulletRegex = this.rules.other.nextBulletRegex(indent);
          const hrRegex = this.rules.other.hrRegex(indent);
          const fencesBeginRegex = this.rules.other.fencesBeginRegex(indent);
          const headingBeginRegex = this.rules.other.headingBeginRegex(indent);
          const htmlBeginRegex = this.rules.other.htmlBeginRegex(indent);
          while (src) {
            const rawLine = src.split("\n", 1)[0];
            let nextLineWithoutTabs;
            nextLine = rawLine;
            if (this.options.pedantic) {
              nextLine = nextLine.replace(this.rules.other.listReplaceNesting, "  ");
              nextLineWithoutTabs = nextLine;
            } else {
              nextLineWithoutTabs = nextLine.replace(this.rules.other.tabCharGlobal, "    ");
            }
            if (fencesBeginRegex.test(nextLine)) {
              break;
            }
            if (headingBeginRegex.test(nextLine)) {
              break;
            }
            if (htmlBeginRegex.test(nextLine)) {
              break;
            }
            if (nextBulletRegex.test(nextLine)) {
              break;
            }
            if (hrRegex.test(nextLine)) {
              break;
            }
            if (nextLineWithoutTabs.search(this.rules.other.nonSpaceChar) >= indent || !nextLine.trim()) {
              itemContents += "\n" + nextLineWithoutTabs.slice(indent);
            } else {
              if (blankLine) {
                break;
              }
              if (line.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4) {
                break;
              }
              if (fencesBeginRegex.test(line)) {
                break;
              }
              if (headingBeginRegex.test(line)) {
                break;
              }
              if (hrRegex.test(line)) {
                break;
              }
              itemContents += "\n" + nextLine;
            }
            if (!blankLine && !nextLine.trim()) {
              blankLine = true;
            }
            raw += rawLine + "\n";
            src = src.substring(rawLine.length + 1);
            line = nextLineWithoutTabs.slice(indent);
          }
        }
        if (!list2.loose) {
          if (endsWithBlankLine) {
            list2.loose = true;
          } else if (this.rules.other.doubleBlankLine.test(raw)) {
            endsWithBlankLine = true;
          }
        }
        let istask = null;
        let ischecked;
        if (this.options.gfm) {
          istask = this.rules.other.listIsTask.exec(itemContents);
          if (istask) {
            ischecked = istask[0] !== "[ ] ";
            itemContents = itemContents.replace(this.rules.other.listReplaceTask, "");
          }
        }
        list2.items.push({
          type: "list_item",
          raw,
          task: !!istask,
          checked: ischecked,
          loose: false,
          text: itemContents,
          tokens: []
        });
        list2.raw += raw;
      }
      const lastItem = list2.items.at(-1);
      if (lastItem) {
        lastItem.raw = lastItem.raw.trimEnd();
        lastItem.text = lastItem.text.trimEnd();
      } else {
        return;
      }
      list2.raw = list2.raw.trimEnd();
      for (let i = 0; i < list2.items.length; i++) {
        this.lexer.state.top = false;
        list2.items[i].tokens = this.lexer.blockTokens(list2.items[i].text, []);
        if (!list2.loose) {
          const spacers = list2.items[i].tokens.filter((t) => t.type === "space");
          const hasMultipleLineBreaks = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
          list2.loose = hasMultipleLineBreaks;
        }
      }
      if (list2.loose) {
        for (let i = 0; i < list2.items.length; i++) {
          list2.items[i].loose = true;
        }
      }
      return list2;
    }
  }
  html(src) {
    const cap = this.rules.block.html.exec(src);
    if (cap) {
      const token = {
        type: "html",
        block: true,
        raw: cap[0],
        pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
        text: cap[0]
      };
      return token;
    }
  }
  def(src) {
    const cap = this.rules.block.def.exec(src);
    if (cap) {
      const tag2 = cap[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " ");
      const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
      const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
      return {
        type: "def",
        tag: tag2,
        raw: cap[0],
        href,
        title
      };
    }
  }
  table(src) {
    const cap = this.rules.block.table.exec(src);
    if (!cap) {
      return;
    }
    if (!this.rules.other.tableDelimiter.test(cap[2])) {
      return;
    }
    const headers = splitCells(cap[1]);
    const aligns = cap[2].replace(this.rules.other.tableAlignChars, "").split("|");
    const rows = cap[3]?.trim() ? cap[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [];
    const item = {
      type: "table",
      raw: cap[0],
      header: [],
      align: [],
      rows: []
    };
    if (headers.length !== aligns.length) {
      return;
    }
    for (const align of aligns) {
      if (this.rules.other.tableAlignRight.test(align)) {
        item.align.push("right");
      } else if (this.rules.other.tableAlignCenter.test(align)) {
        item.align.push("center");
      } else if (this.rules.other.tableAlignLeft.test(align)) {
        item.align.push("left");
      } else {
        item.align.push(null);
      }
    }
    for (let i = 0; i < headers.length; i++) {
      item.header.push({
        text: headers[i],
        tokens: this.lexer.inline(headers[i]),
        header: true,
        align: item.align[i]
      });
    }
    for (const row of rows) {
      item.rows.push(splitCells(row, item.header.length).map((cell, i) => {
        return {
          text: cell,
          tokens: this.lexer.inline(cell),
          header: false,
          align: item.align[i]
        };
      }));
    }
    return item;
  }
  lheading(src) {
    const cap = this.rules.block.lheading.exec(src);
    if (cap) {
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[2].charAt(0) === "=" ? 1 : 2,
        text: cap[1],
        tokens: this.lexer.inline(cap[1])
      };
    }
  }
  paragraph(src) {
    const cap = this.rules.block.paragraph.exec(src);
    if (cap) {
      const text = cap[1].charAt(cap[1].length - 1) === "\n" ? cap[1].slice(0, -1) : cap[1];
      return {
        type: "paragraph",
        raw: cap[0],
        text,
        tokens: this.lexer.inline(text)
      };
    }
  }
  text(src) {
    const cap = this.rules.block.text.exec(src);
    if (cap) {
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        tokens: this.lexer.inline(cap[0])
      };
    }
  }
  escape(src) {
    const cap = this.rules.inline.escape.exec(src);
    if (cap) {
      return {
        type: "escape",
        raw: cap[0],
        text: cap[1]
      };
    }
  }
  tag(src) {
    const cap = this.rules.inline.tag.exec(src);
    if (cap) {
      if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) {
        this.lexer.state.inLink = true;
      } else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) {
        this.lexer.state.inLink = false;
      }
      if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = true;
      } else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = false;
      }
      return {
        type: "html",
        raw: cap[0],
        inLink: this.lexer.state.inLink,
        inRawBlock: this.lexer.state.inRawBlock,
        block: false,
        text: cap[0]
      };
    }
  }
  link(src) {
    const cap = this.rules.inline.link.exec(src);
    if (cap) {
      const trimmedUrl = cap[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
        if (!this.rules.other.endAngleBracket.test(trimmedUrl)) {
          return;
        }
        const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
        if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) {
          return;
        }
      } else {
        const lastParenIndex = findClosingBracket(cap[2], "()");
        if (lastParenIndex === -2) {
          return;
        }
        if (lastParenIndex > -1) {
          const start = cap[0].indexOf("!") === 0 ? 5 : 4;
          const linkLen = start + cap[1].length + lastParenIndex;
          cap[2] = cap[2].substring(0, lastParenIndex);
          cap[0] = cap[0].substring(0, linkLen).trim();
          cap[3] = "";
        }
      }
      let href = cap[2];
      let title = "";
      if (this.options.pedantic) {
        const link2 = this.rules.other.pedanticHrefTitle.exec(href);
        if (link2) {
          href = link2[1];
          title = link2[3];
        }
      } else {
        title = cap[3] ? cap[3].slice(1, -1) : "";
      }
      href = href.trim();
      if (this.rules.other.startAngleBracket.test(href)) {
        if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) {
          href = href.slice(1);
        } else {
          href = href.slice(1, -1);
        }
      }
      return outputLink(cap, {
        href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
        title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
      }, cap[0], this.lexer, this.rules);
    }
  }
  reflink(src, links) {
    let cap;
    if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
      const linkString = (cap[2] || cap[1]).replace(this.rules.other.multipleSpaceGlobal, " ");
      const link2 = links[linkString.toLowerCase()];
      if (!link2) {
        const text = cap[0].charAt(0);
        return {
          type: "text",
          raw: text,
          text
        };
      }
      return outputLink(cap, link2, cap[0], this.lexer, this.rules);
    }
  }
  emStrong(src, maskedSrc, prevChar = "") {
    let match = this.rules.inline.emStrongLDelim.exec(src);
    if (!match) return;
    if (match[3] && prevChar.match(this.rules.other.unicodeAlphaNumeric)) return;
    const nextChar = match[1] || match[2] || "";
    if (!nextChar || !prevChar || this.rules.inline.punctuation.exec(prevChar)) {
      const lLength = [...match[0]].length - 1;
      let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0;
      const endReg = match[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      endReg.lastIndex = 0;
      maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
      while ((match = endReg.exec(maskedSrc)) != null) {
        rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
        if (!rDelim) continue;
        rLength = [...rDelim].length;
        if (match[3] || match[4]) {
          delimTotal += rLength;
          continue;
        } else if (match[5] || match[6]) {
          if (lLength % 3 && !((lLength + rLength) % 3)) {
            midDelimTotal += rLength;
            continue;
          }
        }
        delimTotal -= rLength;
        if (delimTotal > 0) continue;
        rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
        const lastCharLength = [...match[0]][0].length;
        const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
        if (Math.min(lLength, rLength) % 2) {
          const text2 = raw.slice(1, -1);
          return {
            type: "em",
            raw,
            text: text2,
            tokens: this.lexer.inlineTokens(text2)
          };
        }
        const text = raw.slice(2, -2);
        return {
          type: "strong",
          raw,
          text,
          tokens: this.lexer.inlineTokens(text)
        };
      }
    }
  }
  codespan(src) {
    const cap = this.rules.inline.code.exec(src);
    if (cap) {
      let text = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
      const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text);
      const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text) && this.rules.other.endingSpaceChar.test(text);
      if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) {
        text = text.substring(1, text.length - 1);
      }
      return {
        type: "codespan",
        raw: cap[0],
        text
      };
    }
  }
  br(src) {
    const cap = this.rules.inline.br.exec(src);
    if (cap) {
      return {
        type: "br",
        raw: cap[0]
      };
    }
  }
  del(src) {
    const cap = this.rules.inline.del.exec(src);
    if (cap) {
      return {
        type: "del",
        raw: cap[0],
        text: cap[2],
        tokens: this.lexer.inlineTokens(cap[2])
      };
    }
  }
  autolink(src) {
    const cap = this.rules.inline.autolink.exec(src);
    if (cap) {
      let text, href;
      if (cap[2] === "@") {
        text = cap[1];
        href = "mailto:" + text;
      } else {
        text = cap[1];
        href = text;
      }
      return {
        type: "link",
        raw: cap[0],
        text,
        href,
        tokens: [
          {
            type: "text",
            raw: text,
            text
          }
        ]
      };
    }
  }
  url(src) {
    let cap;
    if (cap = this.rules.inline.url.exec(src)) {
      let text, href;
      if (cap[2] === "@") {
        text = cap[0];
        href = "mailto:" + text;
      } else {
        let prevCapZero;
        do {
          prevCapZero = cap[0];
          cap[0] = this.rules.inline._backpedal.exec(cap[0])?.[0] ?? "";
        } while (prevCapZero !== cap[0]);
        text = cap[0];
        if (cap[1] === "www.") {
          href = "http://" + cap[0];
        } else {
          href = cap[0];
        }
      }
      return {
        type: "link",
        raw: cap[0],
        text,
        href,
        tokens: [
          {
            type: "text",
            raw: text,
            text
          }
        ]
      };
    }
  }
  inlineText(src) {
    const cap = this.rules.inline.text.exec(src);
    if (cap) {
      const escaped = this.lexer.state.inRawBlock;
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        escaped
      };
    }
  }
};

// src/Lexer.ts
var _Lexer = class __Lexer {
  tokens;
  options;
  state;
  tokenizer;
  inlineQueue;
  constructor(options2) {
    this.tokens = [];
    this.tokens.links = /* @__PURE__ */ Object.create(null);
    this.options = options2 || _defaults;
    this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
    this.tokenizer = this.options.tokenizer;
    this.tokenizer.options = this.options;
    this.tokenizer.lexer = this;
    this.inlineQueue = [];
    this.state = {
      inLink: false,
      inRawBlock: false,
      top: true
    };
    const rules = {
      other,
      block: block.normal,
      inline: inline.normal
    };
    if (this.options.pedantic) {
      rules.block = block.pedantic;
      rules.inline = inline.pedantic;
    } else if (this.options.gfm) {
      rules.block = block.gfm;
      if (this.options.breaks) {
        rules.inline = inline.breaks;
      } else {
        rules.inline = inline.gfm;
      }
    }
    this.tokenizer.rules = rules;
  }
  /**
   * Expose Rules
   */
  static get rules() {
    return {
      block,
      inline
    };
  }
  /**
   * Static Lex Method
   */
  static lex(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.lex(src);
  }
  /**
   * Static Lex Inline Method
   */
  static lexInline(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.inlineTokens(src);
  }
  /**
   * Preprocessing
   */
  lex(src) {
    src = src.replace(other.carriageReturn, "\n");
    this.blockTokens(src, this.tokens);
    for (let i = 0; i < this.inlineQueue.length; i++) {
      const next = this.inlineQueue[i];
      this.inlineTokens(next.src, next.tokens);
    }
    this.inlineQueue = [];
    return this.tokens;
  }
  blockTokens(src, tokens = [], lastParagraphClipped = false) {
    if (this.options.pedantic) {
      src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
    }
    while (src) {
      let token;
      if (this.options.extensions?.block?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.space(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.raw.length === 1 && lastToken !== void 0) {
          lastToken.raw += "\n";
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.code(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.fences(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.heading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.hr(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.blockquote(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.list(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.html(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.def(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.raw;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else if (!this.tokens.links[token.tag]) {
          this.tokens.links[token.tag] = {
            href: token.href,
            title: token.title
          };
        }
        continue;
      }
      if (token = this.tokenizer.table(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.lheading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startBlock) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startBlock.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
        const lastToken = tokens.at(-1);
        if (lastParagraphClipped && lastToken?.type === "paragraph") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        lastParagraphClipped = cutSrc.length !== src.length;
        src = src.substring(token.raw.length);
        continue;
      }
      if (token = this.tokenizer.text(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    this.state.top = true;
    return tokens;
  }
  inline(src, tokens = []) {
    this.inlineQueue.push({ src, tokens });
    return tokens;
  }
  /**
   * Lexing/Compiling
   */
  inlineTokens(src, tokens = []) {
    let maskedSrc = src;
    let match = null;
    if (this.tokens.links) {
      const links = Object.keys(this.tokens.links);
      if (links.length > 0) {
        while ((match = this.tokenizer.rules.inline.reflinkSearch.exec(maskedSrc)) != null) {
          if (links.includes(match[0].slice(match[0].lastIndexOf("[") + 1, -1))) {
            maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex);
          }
        }
      }
    }
    while ((match = this.tokenizer.rules.inline.anyPunctuation.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "++" + maskedSrc.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
    }
    while ((match = this.tokenizer.rules.inline.blockSkip.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
    }
    let keepPrevChar = false;
    let prevChar = "";
    while (src) {
      if (!keepPrevChar) {
        prevChar = "";
      }
      keepPrevChar = false;
      let token;
      if (this.options.extensions?.inline?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.escape(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.tag(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.link(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.reflink(src, this.tokens.links)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.type === "text" && lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.codespan(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.br(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.del(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.autolink(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (!this.state.inLink && (token = this.tokenizer.url(src))) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startInline) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startInline.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (token = this.tokenizer.inlineText(cutSrc)) {
        src = src.substring(token.raw.length);
        if (token.raw.slice(-1) !== "_") {
          prevChar = token.raw.slice(-1);
        }
        keepPrevChar = true;
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    return tokens;
  }
};

// src/Renderer.ts
var _Renderer = class {
  options;
  parser;
  // set by the parser
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  space(token) {
    return "";
  }
  code({ text, lang, escaped }) {
    const langString = (lang || "").match(other.notSpaceStart)?.[0];
    const code = text.replace(other.endingNewline, "") + "\n";
    if (!langString) {
      return "<pre><code>" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
    }
    return '<pre><code class="language-' + escape2(langString) + '">' + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
  }
  blockquote({ tokens }) {
    const body = this.parser.parse(tokens);
    return `<blockquote>
${body}</blockquote>
`;
  }
  html({ text }) {
    return text;
  }
  heading({ tokens, depth }) {
    return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
  }
  hr(token) {
    return "<hr>\n";
  }
  list(token) {
    const ordered = token.ordered;
    const start = token.start;
    let body = "";
    for (let j = 0; j < token.items.length; j++) {
      const item = token.items[j];
      body += this.listitem(item);
    }
    const type = ordered ? "ol" : "ul";
    const startAttr = ordered && start !== 1 ? ' start="' + start + '"' : "";
    return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
  }
  listitem(item) {
    let itemBody = "";
    if (item.task) {
      const checkbox = this.checkbox({ checked: !!item.checked });
      if (item.loose) {
        if (item.tokens[0]?.type === "paragraph") {
          item.tokens[0].text = checkbox + " " + item.tokens[0].text;
          if (item.tokens[0].tokens && item.tokens[0].tokens.length > 0 && item.tokens[0].tokens[0].type === "text") {
            item.tokens[0].tokens[0].text = checkbox + " " + escape2(item.tokens[0].tokens[0].text);
            item.tokens[0].tokens[0].escaped = true;
          }
        } else {
          item.tokens.unshift({
            type: "text",
            raw: checkbox + " ",
            text: checkbox + " ",
            escaped: true
          });
        }
      } else {
        itemBody += checkbox + " ";
      }
    }
    itemBody += this.parser.parse(item.tokens, !!item.loose);
    return `<li>${itemBody}</li>
`;
  }
  checkbox({ checked }) {
    return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox">';
  }
  paragraph({ tokens }) {
    return `<p>${this.parser.parseInline(tokens)}</p>
`;
  }
  table(token) {
    let header = "";
    let cell = "";
    for (let j = 0; j < token.header.length; j++) {
      cell += this.tablecell(token.header[j]);
    }
    header += this.tablerow({ text: cell });
    let body = "";
    for (let j = 0; j < token.rows.length; j++) {
      const row = token.rows[j];
      cell = "";
      for (let k = 0; k < row.length; k++) {
        cell += this.tablecell(row[k]);
      }
      body += this.tablerow({ text: cell });
    }
    if (body) body = `<tbody>${body}</tbody>`;
    return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
  }
  tablerow({ text }) {
    return `<tr>
${text}</tr>
`;
  }
  tablecell(token) {
    const content = this.parser.parseInline(token.tokens);
    const type = token.header ? "th" : "td";
    const tag2 = token.align ? `<${type} align="${token.align}">` : `<${type}>`;
    return tag2 + content + `</${type}>
`;
  }
  /**
   * span level renderer
   */
  strong({ tokens }) {
    return `<strong>${this.parser.parseInline(tokens)}</strong>`;
  }
  em({ tokens }) {
    return `<em>${this.parser.parseInline(tokens)}</em>`;
  }
  codespan({ text }) {
    return `<code>${escape2(text, true)}</code>`;
  }
  br(token) {
    return "<br>";
  }
  del({ tokens }) {
    return `<del>${this.parser.parseInline(tokens)}</del>`;
  }
  link({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return text;
    }
    href = cleanHref;
    let out = '<a href="' + href + '"';
    if (title) {
      out += ' title="' + escape2(title) + '"';
    }
    out += ">" + text + "</a>";
    return out;
  }
  image({ href, title, text, tokens }) {
    if (tokens) {
      text = this.parser.parseInline(tokens, this.parser.textRenderer);
    }
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return escape2(text);
    }
    href = cleanHref;
    let out = `<img src="${href}" alt="${text}"`;
    if (title) {
      out += ` title="${escape2(title)}"`;
    }
    out += ">";
    return out;
  }
  text(token) {
    return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escape2(token.text);
  }
};

// src/TextRenderer.ts
var _TextRenderer = class {
  // no need for block level renderers
  strong({ text }) {
    return text;
  }
  em({ text }) {
    return text;
  }
  codespan({ text }) {
    return text;
  }
  del({ text }) {
    return text;
  }
  html({ text }) {
    return text;
  }
  text({ text }) {
    return text;
  }
  link({ text }) {
    return "" + text;
  }
  image({ text }) {
    return "" + text;
  }
  br() {
    return "";
  }
};

// src/Parser.ts
var _Parser = class __Parser {
  options;
  renderer;
  textRenderer;
  constructor(options2) {
    this.options = options2 || _defaults;
    this.options.renderer = this.options.renderer || new _Renderer();
    this.renderer = this.options.renderer;
    this.renderer.options = this.options;
    this.renderer.parser = this;
    this.textRenderer = new _TextRenderer();
  }
  /**
   * Static Parse Method
   */
  static parse(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parse(tokens);
  }
  /**
   * Static Parse Inline Method
   */
  static parseInline(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parseInline(tokens);
  }
  /**
   * Parse Loop
   */
  parse(tokens, top = true) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const genericToken = anyToken;
        const ret = this.options.extensions.renderers[genericToken.type].call({ parser: this }, genericToken);
        if (ret !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "paragraph", "text"].includes(genericToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "space": {
          out += this.renderer.space(token);
          continue;
        }
        case "hr": {
          out += this.renderer.hr(token);
          continue;
        }
        case "heading": {
          out += this.renderer.heading(token);
          continue;
        }
        case "code": {
          out += this.renderer.code(token);
          continue;
        }
        case "table": {
          out += this.renderer.table(token);
          continue;
        }
        case "blockquote": {
          out += this.renderer.blockquote(token);
          continue;
        }
        case "list": {
          out += this.renderer.list(token);
          continue;
        }
        case "html": {
          out += this.renderer.html(token);
          continue;
        }
        case "paragraph": {
          out += this.renderer.paragraph(token);
          continue;
        }
        case "text": {
          let textToken = token;
          let body = this.renderer.text(textToken);
          while (i + 1 < tokens.length && tokens[i + 1].type === "text") {
            textToken = tokens[++i];
            body += "\n" + this.renderer.text(textToken);
          }
          if (top) {
            out += this.renderer.paragraph({
              type: "paragraph",
              raw: body,
              text: body,
              tokens: [{ type: "text", raw: body, text: body, escaped: true }]
            });
          } else {
            out += body;
          }
          continue;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
  /**
   * Parse Inline Tokens
   */
  parseInline(tokens, renderer = this.renderer) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const ret = this.options.extensions.renderers[anyToken.type].call({ parser: this }, anyToken);
        if (ret !== false || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(anyToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "escape": {
          out += renderer.text(token);
          break;
        }
        case "html": {
          out += renderer.html(token);
          break;
        }
        case "link": {
          out += renderer.link(token);
          break;
        }
        case "image": {
          out += renderer.image(token);
          break;
        }
        case "strong": {
          out += renderer.strong(token);
          break;
        }
        case "em": {
          out += renderer.em(token);
          break;
        }
        case "codespan": {
          out += renderer.codespan(token);
          break;
        }
        case "br": {
          out += renderer.br(token);
          break;
        }
        case "del": {
          out += renderer.del(token);
          break;
        }
        case "text": {
          out += renderer.text(token);
          break;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
};

// src/Hooks.ts
var _Hooks = class {
  options;
  block;
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  static passThroughHooks = /* @__PURE__ */ new Set([
    "preprocess",
    "postprocess",
    "processAllTokens"
  ]);
  /**
   * Process markdown before marked
   */
  preprocess(markdown) {
    return markdown;
  }
  /**
   * Process HTML after marked is finished
   */
  postprocess(html2) {
    return html2;
  }
  /**
   * Process all tokens before walk tokens
   */
  processAllTokens(tokens) {
    return tokens;
  }
  /**
   * Provide function to tokenize markdown
   */
  provideLexer() {
    return this.block ? _Lexer.lex : _Lexer.lexInline;
  }
  /**
   * Provide function to parse tokens
   */
  provideParser() {
    return this.block ? _Parser.parse : _Parser.parseInline;
  }
};

// src/Instance.ts
var Marked = class {
  defaults = _getDefaults();
  options = this.setOptions;
  parse = this.parseMarkdown(true);
  parseInline = this.parseMarkdown(false);
  Parser = _Parser;
  Renderer = _Renderer;
  TextRenderer = _TextRenderer;
  Lexer = _Lexer;
  Tokenizer = _Tokenizer;
  Hooks = _Hooks;
  constructor(...args) {
    this.use(...args);
  }
  /**
   * Run callback for every token
   */
  walkTokens(tokens, callback) {
    let values = [];
    for (const token of tokens) {
      values = values.concat(callback.call(this, token));
      switch (token.type) {
        case "table": {
          const tableToken = token;
          for (const cell of tableToken.header) {
            values = values.concat(this.walkTokens(cell.tokens, callback));
          }
          for (const row of tableToken.rows) {
            for (const cell of row) {
              values = values.concat(this.walkTokens(cell.tokens, callback));
            }
          }
          break;
        }
        case "list": {
          const listToken = token;
          values = values.concat(this.walkTokens(listToken.items, callback));
          break;
        }
        default: {
          const genericToken = token;
          if (this.defaults.extensions?.childTokens?.[genericToken.type]) {
            this.defaults.extensions.childTokens[genericToken.type].forEach((childTokens) => {
              const tokens2 = genericToken[childTokens].flat(Infinity);
              values = values.concat(this.walkTokens(tokens2, callback));
            });
          } else if (genericToken.tokens) {
            values = values.concat(this.walkTokens(genericToken.tokens, callback));
          }
        }
      }
    }
    return values;
  }
  use(...args) {
    const extensions = this.defaults.extensions || { renderers: {}, childTokens: {} };
    args.forEach((pack) => {
      const opts = { ...pack };
      opts.async = this.defaults.async || opts.async || false;
      if (pack.extensions) {
        pack.extensions.forEach((ext) => {
          if (!ext.name) {
            throw new Error("extension name required");
          }
          if ("renderer" in ext) {
            const prevRenderer = extensions.renderers[ext.name];
            if (prevRenderer) {
              extensions.renderers[ext.name] = function(...args2) {
                let ret = ext.renderer.apply(this, args2);
                if (ret === false) {
                  ret = prevRenderer.apply(this, args2);
                }
                return ret;
              };
            } else {
              extensions.renderers[ext.name] = ext.renderer;
            }
          }
          if ("tokenizer" in ext) {
            if (!ext.level || ext.level !== "block" && ext.level !== "inline") {
              throw new Error("extension level must be 'block' or 'inline'");
            }
            const extLevel = extensions[ext.level];
            if (extLevel) {
              extLevel.unshift(ext.tokenizer);
            } else {
              extensions[ext.level] = [ext.tokenizer];
            }
            if (ext.start) {
              if (ext.level === "block") {
                if (extensions.startBlock) {
                  extensions.startBlock.push(ext.start);
                } else {
                  extensions.startBlock = [ext.start];
                }
              } else if (ext.level === "inline") {
                if (extensions.startInline) {
                  extensions.startInline.push(ext.start);
                } else {
                  extensions.startInline = [ext.start];
                }
              }
            }
          }
          if ("childTokens" in ext && ext.childTokens) {
            extensions.childTokens[ext.name] = ext.childTokens;
          }
        });
        opts.extensions = extensions;
      }
      if (pack.renderer) {
        const renderer = this.defaults.renderer || new _Renderer(this.defaults);
        for (const prop in pack.renderer) {
          if (!(prop in renderer)) {
            throw new Error(`renderer '${prop}' does not exist`);
          }
          if (["options", "parser"].includes(prop)) {
            continue;
          }
          const rendererProp = prop;
          const rendererFunc = pack.renderer[rendererProp];
          const prevRenderer = renderer[rendererProp];
          renderer[rendererProp] = (...args2) => {
            let ret = rendererFunc.apply(renderer, args2);
            if (ret === false) {
              ret = prevRenderer.apply(renderer, args2);
            }
            return ret || "";
          };
        }
        opts.renderer = renderer;
      }
      if (pack.tokenizer) {
        const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
        for (const prop in pack.tokenizer) {
          if (!(prop in tokenizer)) {
            throw new Error(`tokenizer '${prop}' does not exist`);
          }
          if (["options", "rules", "lexer"].includes(prop)) {
            continue;
          }
          const tokenizerProp = prop;
          const tokenizerFunc = pack.tokenizer[tokenizerProp];
          const prevTokenizer = tokenizer[tokenizerProp];
          tokenizer[tokenizerProp] = (...args2) => {
            let ret = tokenizerFunc.apply(tokenizer, args2);
            if (ret === false) {
              ret = prevTokenizer.apply(tokenizer, args2);
            }
            return ret;
          };
        }
        opts.tokenizer = tokenizer;
      }
      if (pack.hooks) {
        const hooks = this.defaults.hooks || new _Hooks();
        for (const prop in pack.hooks) {
          if (!(prop in hooks)) {
            throw new Error(`hook '${prop}' does not exist`);
          }
          if (["options", "block"].includes(prop)) {
            continue;
          }
          const hooksProp = prop;
          const hooksFunc = pack.hooks[hooksProp];
          const prevHook = hooks[hooksProp];
          if (_Hooks.passThroughHooks.has(prop)) {
            hooks[hooksProp] = (arg) => {
              if (this.defaults.async) {
                return Promise.resolve(hooksFunc.call(hooks, arg)).then((ret2) => {
                  return prevHook.call(hooks, ret2);
                });
              }
              const ret = hooksFunc.call(hooks, arg);
              return prevHook.call(hooks, ret);
            };
          } else {
            hooks[hooksProp] = (...args2) => {
              let ret = hooksFunc.apply(hooks, args2);
              if (ret === false) {
                ret = prevHook.apply(hooks, args2);
              }
              return ret;
            };
          }
        }
        opts.hooks = hooks;
      }
      if (pack.walkTokens) {
        const walkTokens2 = this.defaults.walkTokens;
        const packWalktokens = pack.walkTokens;
        opts.walkTokens = function(token) {
          let values = [];
          values.push(packWalktokens.call(this, token));
          if (walkTokens2) {
            values = values.concat(walkTokens2.call(this, token));
          }
          return values;
        };
      }
      this.defaults = { ...this.defaults, ...opts };
    });
    return this;
  }
  setOptions(opt) {
    this.defaults = { ...this.defaults, ...opt };
    return this;
  }
  lexer(src, options2) {
    return _Lexer.lex(src, options2 ?? this.defaults);
  }
  parser(tokens, options2) {
    return _Parser.parse(tokens, options2 ?? this.defaults);
  }
  parseMarkdown(blockType) {
    const parse2 = (src, options2) => {
      const origOpt = { ...options2 };
      const opt = { ...this.defaults, ...origOpt };
      const throwError = this.onError(!!opt.silent, !!opt.async);
      if (this.defaults.async === true && origOpt.async === false) {
        return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      }
      if (typeof src === "undefined" || src === null) {
        return throwError(new Error("marked(): input parameter is undefined or null"));
      }
      if (typeof src !== "string") {
        return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
      }
      if (opt.hooks) {
        opt.hooks.options = opt;
        opt.hooks.block = blockType;
      }
      const lexer2 = opt.hooks ? opt.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
      const parser2 = opt.hooks ? opt.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
      if (opt.async) {
        return Promise.resolve(opt.hooks ? opt.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt)).then((tokens) => opt.hooks ? opt.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt.walkTokens ? Promise.all(this.walkTokens(tokens, opt.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt)).then((html2) => opt.hooks ? opt.hooks.postprocess(html2) : html2).catch(throwError);
      }
      try {
        if (opt.hooks) {
          src = opt.hooks.preprocess(src);
        }
        let tokens = lexer2(src, opt);
        if (opt.hooks) {
          tokens = opt.hooks.processAllTokens(tokens);
        }
        if (opt.walkTokens) {
          this.walkTokens(tokens, opt.walkTokens);
        }
        let html2 = parser2(tokens, opt);
        if (opt.hooks) {
          html2 = opt.hooks.postprocess(html2);
        }
        return html2;
      } catch (e) {
        return throwError(e);
      }
    };
    return parse2;
  }
  onError(silent, async) {
    return (e) => {
      e.message += "\nPlease report this to https://github.com/markedjs/marked.";
      if (silent) {
        const msg = "<p>An error occurred:</p><pre>" + escape2(e.message + "", true) + "</pre>";
        if (async) {
          return Promise.resolve(msg);
        }
        return msg;
      }
      if (async) {
        return Promise.reject(e);
      }
      throw e;
    };
  }
};

// src/marked.ts
var markedInstance = new Marked();
function marked(src, opt) {
  return markedInstance.parse(src, opt);
}
marked.options = marked.setOptions = function(options2) {
  markedInstance.setOptions(options2);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.getDefaults = _getDefaults;
marked.defaults = _defaults;
marked.use = function(...args) {
  markedInstance.use(...args);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.walkTokens = function(tokens, callback) {
  return markedInstance.walkTokens(tokens, callback);
};
marked.parseInline = markedInstance.parseInline;
marked.Parser = _Parser;
marked.parser = _Parser.parse;
marked.Renderer = _Renderer;
marked.TextRenderer = _TextRenderer;
marked.Lexer = _Lexer;
marked.lexer = _Lexer.lex;
marked.Tokenizer = _Tokenizer;
marked.Hooks = _Hooks;
marked.parse = marked;
marked.options;
marked.setOptions;
marked.use;
marked.walkTokens;
marked.parseInline;
_Parser.parse;
_Lexer.lex;/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */

var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Icon = reactExports.forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return reactExports.createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => reactExports.createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const createLucideIcon = (iconName, iconNode) => {
  const Component = reactExports.forwardRef(
    ({ className, ...props }, ref) => reactExports.createElement(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ArrowLeft = createLucideIcon("ArrowLeft", [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ArrowRight = createLucideIcon("ArrowRight", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ArrowUp = createLucideIcon("ArrowUp", [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Bookmark = createLucideIcon("Bookmark", [
  ["path", { d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z", key: "1fy3hk" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ChevronDown = createLucideIcon("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ChevronRight = createLucideIcon("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const CircleCheck = createLucideIcon("CircleCheck", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ExternalLink = createLucideIcon("ExternalLink", [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const FileDiff = createLucideIcon("FileDiff", [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M9 10h6", key: "9gxzsh" }],
  ["path", { d: "M12 13V7", key: "h0r20n" }],
  ["path", { d: "M9 17h6", key: "r8uit2" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const FileText = createLucideIcon("FileText", [
  ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const FolderOpen = createLucideIcon("FolderOpen", [
  [
    "path",
    {
      d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
      key: "usdka0"
    }
  ]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Globe = createLucideIcon("Globe", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }],
  ["path", { d: "M2 12h20", key: "9i4pu4" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Image = createLucideIcon("Image", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const LoaderCircle = createLucideIcon("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const LockOpen = createLucideIcon("LockOpen", [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1", key: "1mm8w8" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Lock = createLucideIcon("Lock", [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Maximize2 = createLucideIcon("Maximize2", [
  ["polyline", { points: "15 3 21 3 21 9", key: "mznyad" }],
  ["polyline", { points: "9 21 3 21 3 15", key: "1avn1i" }],
  ["line", { x1: "21", x2: "14", y1: "3", y2: "10", key: "ota7mn" }],
  ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Mic = createLucideIcon("Mic", [
  ["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "131961" }],
  ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }],
  ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Minimize2 = createLucideIcon("Minimize2", [
  ["polyline", { points: "4 14 10 14 10 20", key: "11kfnr" }],
  ["polyline", { points: "20 10 14 10 14 4", key: "rlmsce" }],
  ["line", { x1: "14", x2: "21", y1: "10", y2: "3", key: "o5lafz" }],
  ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Pencil = createLucideIcon("Pencil", [
  [
    "path",
    {
      d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      key: "1a8usu"
    }
  ],
  ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Plus = createLucideIcon("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const RefreshCw = createLucideIcon("RefreshCw", [
  ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
  ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
  ["path", { d: "M8 16H3v5", key: "1cv678" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const RotateCcw = createLucideIcon("RotateCcw", [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const RotateCw = createLucideIcon("RotateCw", [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Search = createLucideIcon("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const ShieldCheck = createLucideIcon("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Square = createLucideIcon("Square", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const Trash2 = createLucideIcon("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const TriangleAlert = createLucideIcon("TriangleAlert", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]);/**
 * @license lucide-react v0.469.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */


const X = createLucideIcon("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);// 请求口子（2026-12-01 从 App.jsx 抽出来）：所有请求都走这一个前缀。
// 将来打包成 app，只要改 index.html 里的 window.__API_BASE__，代码一个字不用动。
const 接口 = p => (window.__API_BASE__ ?? '') + p;// 折叠分档（2026-12-24）
//
// 为什么多出这一档：长命原来只有「一行摘要」和「全量」两档。
// 主流工作台是三档——Codex CLI 的工具结果只留 3 行预览
// （codex-rs/tui/src/tool_output.rs:20 PREVIEW_LINES = 3），
// Gemini CLI 留 15 行（packages/cli/src/ui/constants.ts:48 ACTIVE_SHELL_MAX_LINES = 15），
// 超出的写明「还有 N 行」，想看全量再点开。
// 两档之间没有中间档的后果：用户点开一张卡就是一大片，
// 既看不出内容有多长，也不知道自己在往下滚什么。
//
// 「跑完自己收起来」在主流里查不到实例（2026-12-24 调研），
// 那是长命可以自己加的增强，不是对标项，所以这里不做。
//
// 这一文件只算账（该显示哪几行、还剩几行、摘要怎么写），不做界面活：
// 界面里的点击行为 jsdom 测不了，纯函数能直接验。

/** 默认预览行数：跟 Gemini CLI 的 15 行一致。 */
const 预览行 = 15;

/**
 * 算一算这段文字该显示哪几行、还剩几行。
 * 空文本不报错：工具还没出结果时就是空串。
 */
function 分档(文, 行数 = 预览行) {
  const 全文 = String(文 ?? '');
  if (全文 === '') return {
    显示: '',
    还有: 0,
    总行: 0,
    总字: 0,
    够短: true
  };
  const 行们 = 全文.split('\n');
  const 总行 = 行们.length;
  const 总字 = 全文.length;
  const 够短 = 总行 <= 行数;
  return {
    显示: 够短 ? 全文 : 行们.slice(0, 行数).join('\n'),
    还有: 够短 ? 0 : 总行 - 行数,
    总行,
    总字,
    够短
  };
}

/**
 * 摘要行上的量级：让人不点开就知道这段有多长
 * （照 Codex 的「… +N lines」那个思路）。
 */
function 量级(文) {
  const 档 = 分档(文);
  if (档.总字 === 0) return '';
  return '结果 ' + 档.总行 + ' 行 · ' + 档.总字 + ' 字';
}// 折叠卡的开合（2026-12-24）
//
// 为什么不能写 <details open={开} onToggle={回写}>：
// 浏览器在 open 被改的时候也会发 toggle，回写回来的值就成了「用户手动值」，
// 而手动值优先级最高——于是点过一次「全展开」，每张卡的手动值都成了 true，
// 再点「全收起」就再也收不回去了（全局开关被手动值压死）。
//
// 规矩只有一条：全局开关（全展开 / 全收起）一变，就以它为准，手动值作废。
// 平时没人动过全局开关，才用卡片自己的默认（失败的卡默认展开）。
//
// 点击也不交给浏览器：summary 上 preventDefault，自己改状态。
// 不然浏览器先改了 open 再发 toggle，又回到「手动值锁死」那条老路上。

/**
 * @param {boolean} 默认开 没人动过时这张卡该不该开（失败的卡传 true）
 * @param {boolean} 全量 这条消息的「全展开 / 全收起」总开关
 * @returns {{开: boolean, 切换: (事件?: { preventDefault?: () => void }) => void}}
 */
function use折叠卡(默认开, 全量) {
  const [手开, 设手开] = reactExports.useState(null);
  const [上次全量, 设上次全量] = reactExports.useState(全量);
  // 全局开关变了：以它为准。写在渲染期（不是 useEffect），React 会当场重画一遍，不闪。
  if (上次全量 !== 全量) {
    设上次全量(全量);
    设手开(全量);
  }
  const 开 = 手开 === null ? 默认开 : 手开;
  const 切换 = 事件 => {
    事件?.preventDefault?.();
    设手开(!开);
  };
  return {
    开,
    切换
  };
}// 派活卡的任务解析（2026-12-24）
//
// 为什么单独一个文件：派活卡老显示「（没写任务）」，用户骂这是黑箱。
// 病根有两处：后端把工具参数砍到 90 字符（已修，循环.js），前端只认完整 JSON。
// 这一层做成纯函数，是为了能直接测——「派了什么活」不能再是黑箱。
// 宁可给半截，也不能给「没写任务」：黑箱比半截更糟。

/** 从参数里抠出任务文本。参被截断导致 JSON 解析不了时，用正则兜底。 */
function 抠任务(参) {
  const 原 = String(参 ?? '');
  try {
    const 解 = JSON.parse(原);
    if (解 && typeof 解 === 'object') {
      const t = 解.任务 ?? 解.task ?? '';
      if (typeof t === 'string' && t !== '') return t;
    }
  } catch {/* 参被截断了，走正则 */}
  // 宽松版：不要结尾那个引号——参被截断的时候根本没有结尾引号
  const m = /"(?:task|任务)"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(原);
  if (!m) return '';
  try {
    return JSON.parse('"' + m[1] + '"');
  } catch {
    return m[1];
  }
}

/** 从参数里抠出派给谁（角色名）。 */
function 抠派给(参) {
  const 原 = String(参 ?? '');
  try {
    const 解 = JSON.parse(原);
    if (解 && typeof 解 === 'object') {
      const n = 解.名 ?? 解.role ?? '';
      if (typeof n === 'string' && n !== '') return n;
    }
  } catch {/* 参被截断了，走正则 */}
  const m = /"(?:名|role)"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(原);
  if (!m) return '';
  try {
    return JSON.parse('"' + m[1] + '"');
  } catch {
    return m[1];
  }
}

/** 从工具结果尾巴里抠出用时（工具会写「（成功 · 用了 12 秒）」）。 */
function 抠用时(文) {
  const m = /用了\s*(\d+)\s*秒/.exec(String(文 ?? ''));
  return m ? Number(m[1]) : 0;
}// 工具参数压成一句话（2026-12-24 从 部件.jsx 搬出来）
//
// 为什么搬出来：阶段 4 要按工具归组，组头也得有一句人话概括（「读了 3 个文件」），
// 那就得用到同一份 参数摘要。以前它长在 部件.jsx 里——一个 .jsx 文件，
// 纯函数模块 import 它会连 JSX 语法一起拖进来，node --test 直接跑不了。
// 一份实现两处用，别各写一套（两套判断就是两套真相，迟早对不上）。
//
// 工具参数压成一句话（定调稿里是「90 分钟 · 0.9s」那种短摘要）。
// 以前直接摊原始 JSON，一行四五十个字符，扫不下去。
// 这里挑出标量值拼起来，长的截断。
function 参数摘要(原文) {
  const 参 = String(原文 ?? '').trim();
  if (参 === '') return '';
  let 解 = null;
  try {
    解 = JSON.parse(参);
  } catch (e) {/* 不是 JSON，就当普通字符串 */}
  if (!解 || typeof 解 !== 'object' || Array.isArray(解)) {
    return 参.length > 40 ? 参.slice(0, 40) + '…' : 参;
  }
  // 先挑能认出「这是什么」的键：路径、文件名、命令、查询词。
  // 不然 write_file 会把文件正文当摘要——一屏全是字，什么也没说清。
  const 认得出的 = ['path', 'file', 'name', 'command', 'query', 'pattern', 'target', 'url'];
  const 挑 = [];
  for (const k of 认得出的) {
    const v = 解[k];
    if (typeof v === 'string' && v !== '') 挑.push(v);
  }
  if (挑.length === 0) {
    const 值们 = Object.values(解).filter(x => typeof x === 'number' || typeof x === 'boolean' || typeof x === 'string');
    for (const v of 值们) 挑.push(String(v));
  }
  if (挑.length === 0) return 参.length > 40 ? 参.slice(0, 40) + '…' : 参;
  const 拼 = 挑.slice(0, 2).join(' · ');
  return 拼.length > 46 ? 拼.slice(0, 46) + '…' : 拼;
}/*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE */
function _arrayLikeToArray(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function _iterableToArrayLimit(r, t) {
	var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r;
	if (null != e) {
		var l, n, i, a, u = [], o = true, f = false;
		try {
			if (i = (e = e.call(r)).next, 0 === t) ; else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0);
		} catch (r) {
			f = true, n = r;
		} finally {
			try {
				if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return;
			} finally {
				if (f) throw n;
			}
		}
		return u;
	}
}
function _nonIterableRest() {
	throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
/*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */
function _slicedToArray(r, e) {
	return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _unsupportedIterableToArray(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
	}
}
const entries = Object.entries;
const objectKeys = Object.keys;
const setPrototypeOf = Object.setPrototypeOf;
const isFrozen = Object.isFrozen;
const getPrototypeOf = Object.getPrototypeOf;
const getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
let freeze = Object.freeze;
let seal = Object.seal;
let create = Object.create;
let _ref = typeof Reflect !== "undefined" && Reflect;
let apply = _ref.apply;
let construct = _ref.construct;
if (!freeze) freeze = function freeze(x) {
	return x;
};
if (!seal) seal = function seal(x) {
	return x;
};
if (!apply) apply = function apply(func, thisArg) {
	for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
	return func.apply(thisArg, args);
};
if (!construct) construct = function construct(Func) {
	for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) args[_key2 - 1] = arguments[_key2];
	return new Func(...args);
};
const arrayForEach = unapply(Array.prototype.forEach);
const arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
const arrayPop = unapply(Array.prototype.pop);
const arrayPush = unapply(Array.prototype.push);
const arraySlice = unapply(Array.prototype.slice);
const arraySplice = unapply(Array.prototype.splice);
const arrayIsArray = Array.isArray;
const setCreate = unconstruct(Set);
const setAdd = unapply(Set.prototype.add);
const setHas = unapply(Set.prototype.has);
const setDelete = unapply(Set.prototype.delete);
const mapCreate = unconstruct(Map);
const mapGet = unapply(Map.prototype.get);
const mapSet = unapply(Map.prototype.set);
const stringToLowerCase = unapply(String.prototype.toLowerCase);
const stringToString = unapply(String.prototype.toString);
const stringMatch = unapply(String.prototype.match);
const stringReplace = unapply(String.prototype.replace);
const stringIndexOf = unapply(String.prototype.indexOf);
const stringTrim = unapply(String.prototype.trim);
const numberToString = unapply(Number.prototype.toString);
const booleanToString = unapply(Boolean.prototype.toString);
const bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
const symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
const objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
const objectToString = unapply(Object.prototype.toString);
const regExpTestRaw = RegExp.prototype.test;
const regExpTest = function regExpTest(regExp, value) {
	if (regExp instanceof RegExp) regExp.lastIndex = 0;
	return apply(regExpTestRaw, regExp, [value]);
};
const typeErrorCreate = unconstruct(TypeError);
/**
* Creates a new function that calls the given function with a specified thisArg and arguments.
*
* @param func - The function to be wrapped and called.
* @returns A new function that calls the given function with a specified thisArg and arguments.
*/
function unapply(func) {
	return function(thisArg) {
		for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) args[_key3 - 1] = arguments[_key3];
		return apply(func, thisArg, args);
	};
}
/**
* Creates a new function that constructs an instance of the given constructor function with the provided arguments.
*
* @param func - The constructor function to be wrapped and called.
* @returns A new function that constructs an instance of the given constructor function with the provided arguments.
*/
function unconstruct(Func) {
	return function() {
		for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) args[_key4] = arguments[_key4];
		return construct(Func, args);
	};
}
/**
* Add properties to a lookup table
*
* @param set - The set to which elements will be added.
* @param array - The array containing elements to be added to the set.
* @param transformCaseFunc - An optional function to transform the case of each element before adding to the set.
* @returns The modified set with added elements.
*/
function addToSet(set, array) {
	let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
	if (setPrototypeOf) setPrototypeOf(set, null);
	if (!arrayIsArray(array)) return set;
	let l = array.length;
	while (l--) {
		let element = array[l];
		if (typeof element === "string") {
			const lcElement = transformCaseFunc(element);
			if (lcElement !== element) {
				if (!isFrozen(array)) array[l] = lcElement;
				element = lcElement;
			}
		}
		set[element] = true;
	}
	return set;
}
/**
* Clean up an array to harden against CSPP
*
* @param array - The array to be cleaned.
* @returns The cleaned version of the array
*/
function cleanArray(array) {
	for (let index = 0; index < array.length; index++) if (!objectHasOwnProperty(array, index)) array[index] = null;
	return array;
}
/**
* Shallow clone an object
*
* @param object - The object to be cloned.
* @returns A new object that copies the original.
*/
function clone(object) {
	const newObject = create(null);
	for (const _ref2 of entries(object)) {
		var _ref3 = _slicedToArray(_ref2, 2);
		const property = _ref3[0];
		const value = _ref3[1];
		if (objectHasOwnProperty(object, property)) {
			if (arrayIsArray(value)) newObject[property] = cleanArray(value);
			else if (value && typeof value === "object" && value.constructor === Object) newObject[property] = clone(value);
			else newObject[property] = value;
		}
	}
	return newObject;
}
/**
* Copy a flat lookup table
*
* @param set - The set to copy.
* @returns A new prototype-free set with the same entries.
*/
function cloneSet(set) {
	const newSet = create(null);
	const keys = objectKeys(set);
	let l = keys.length;
	while (l--) newSet[keys[l]] = set[keys[l]];
	return newSet;
}
/**
* Convert non-node values into strings without depending on direct property access.
*
* @param value - The value to stringify.
* @returns A string representation of the provided value.
*/
function stringifyValue(value) {
	switch (typeof value) {
		case "string": return value;
		case "number": return numberToString(value);
		case "boolean": return booleanToString(value);
		case "bigint": return bigintToString ? bigintToString(value) : "0";
		case "symbol": return symbolToString ? symbolToString(value) : "Symbol()";
		case "undefined": return objectToString(value);
		case "function":
		case "object": {
			if (value === null) return objectToString(value);
			const valueAsRecord = value;
			const valueToString = lookupGetter(valueAsRecord, "toString");
			if (typeof valueToString === "function") {
				const stringified = valueToString(valueAsRecord);
				return typeof stringified === "string" ? stringified : objectToString(stringified);
			}
			return objectToString(value);
		}
		default: return objectToString(value);
	}
}
/**
* This method automatically checks if the prop is function or getter and behaves accordingly.
*
* @param object - The object to look up the getter function in its prototype chain.
* @param prop - The property name for which to find the getter function.
* @returns The getter function found in the prototype chain or a fallback function.
*/
function lookupGetter(object, prop) {
	while (object !== null) {
		const desc = getOwnPropertyDescriptor(object, prop);
		if (desc) {
			if (desc.get) return unapply(desc.get);
			if (typeof desc.value === "function") return unapply(desc.value);
		}
		object = getPrototypeOf(object);
	}
	function fallbackValue() {
		return null;
	}
	return fallbackValue;
}
/**
* Like lookupGetter, but for accessor properties only, and returns null
* instead of a null-returning fallback when no getter exists on the chain.
* Lets a caller fall back to a direct property read in environments that
* lack the getter, where a fallback returning null would be indistinguishable
* from a legitimate null value (e.g. namespaceURI of a no-namespace element).
*
* @param object - The object (usually a prototype) to start the lookup at.
* @param prop - The accessor property name.
* @returns The unapplied getter, or null if none was found.
*/
function lookupAccessor(object, prop) {
	while (object !== null) {
		const desc = getOwnPropertyDescriptor(object, prop);
		if (desc) return desc.get ? unapply(desc.get) : null;
		object = getPrototypeOf(object);
	}
	return null;
}
function isRegex(value) {
	if (!value) return false;
	try {
		regExpTest(value, "");
		return true;
	} catch (_unused) {
		return false;
	}
}
const html$1 = freeze([
	"a",
	"abbr",
	"acronym",
	"address",
	"area",
	"article",
	"aside",
	"audio",
	"b",
	"bdi",
	"bdo",
	"big",
	"blink",
	"blockquote",
	"body",
	"br",
	"button",
	"canvas",
	"caption",
	"center",
	"cite",
	"code",
	"col",
	"colgroup",
	"content",
	"data",
	"datalist",
	"dd",
	"decorator",
	"del",
	"details",
	"dfn",
	"dialog",
	"dir",
	"div",
	"dl",
	"dt",
	"element",
	"em",
	"fieldset",
	"figcaption",
	"figure",
	"font",
	"footer",
	"form",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"head",
	"header",
	"hgroup",
	"hr",
	"html",
	"i",
	"img",
	"input",
	"ins",
	"kbd",
	"label",
	"legend",
	"li",
	"main",
	"map",
	"mark",
	"marquee",
	"menu",
	"menuitem",
	"meter",
	"nav",
	"nobr",
	"ol",
	"optgroup",
	"option",
	"output",
	"p",
	"picture",
	"pre",
	"progress",
	"q",
	"rp",
	"rt",
	"ruby",
	"s",
	"samp",
	"search",
	"section",
	"select",
	"shadow",
	"slot",
	"small",
	"source",
	"spacer",
	"span",
	"strike",
	"strong",
	"style",
	"sub",
	"summary",
	"sup",
	"table",
	"tbody",
	"td",
	"template",
	"textarea",
	"tfoot",
	"th",
	"thead",
	"time",
	"tr",
	"track",
	"tt",
	"u",
	"ul",
	"var",
	"video",
	"wbr"
]);
const svg$1 = freeze([
	"svg",
	"a",
	"altglyph",
	"altglyphdef",
	"altglyphitem",
	"animatecolor",
	"animatemotion",
	"animatetransform",
	"circle",
	"clippath",
	"defs",
	"desc",
	"ellipse",
	"filter",
	"font",
	"g",
	"glyph",
	"glyphref",
	"hkern",
	"image",
	"line",
	"lineargradient",
	"marker",
	"mask",
	"metadata",
	"mpath",
	"path",
	"pattern",
	"polygon",
	"polyline",
	"radialgradient",
	"rect",
	"stop",
	"style",
	"switch",
	"symbol",
	"text",
	"textpath",
	"title",
	"tref",
	"tspan",
	"view",
	"vkern"
]);
const svgFilters = freeze([
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence"
]);
const svgDisallowed = freeze([
	"animate",
	"color-profile",
	"cursor",
	"discard",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignobject",
	"hatch",
	"hatchpath",
	"mesh",
	"meshgradient",
	"meshpatch",
	"meshrow",
	"missing-glyph",
	"script",
	"set",
	"solidcolor",
	"unknown",
	"use"
]);
const mathMl$1 = freeze([
	"math",
	"menclose",
	"merror",
	"mfenced",
	"mfrac",
	"mglyph",
	"mi",
	"mlabeledtr",
	"mmultiscripts",
	"mn",
	"mo",
	"mover",
	"mpadded",
	"mphantom",
	"mroot",
	"mrow",
	"ms",
	"mspace",
	"msqrt",
	"mstyle",
	"msub",
	"msup",
	"msubsup",
	"mtable",
	"mtd",
	"mtext",
	"mtr",
	"munder",
	"munderover",
	"mprescripts"
]);
const mathMlDisallowed = freeze([
	"maction",
	"maligngroup",
	"malignmark",
	"mlongdiv",
	"mscarries",
	"mscarry",
	"msgroup",
	"mstack",
	"msline",
	"msrow",
	"semantics",
	"annotation",
	"annotation-xml",
	"mprescripts",
	"none"
]);
const text = freeze(["#text"]);
const html = freeze([
	"accept",
	"action",
	"align",
	"alt",
	"autocapitalize",
	"autocomplete",
	"autopictureinpicture",
	"autoplay",
	"background",
	"bgcolor",
	"border",
	"capture",
	"cellpadding",
	"cellspacing",
	"checked",
	"cite",
	"class",
	"clear",
	"color",
	"cols",
	"colspan",
	"command",
	"commandfor",
	"controls",
	"controlslist",
	"coords",
	"crossorigin",
	"datetime",
	"decoding",
	"default",
	"dir",
	"disabled",
	"disablepictureinpicture",
	"disableremoteplayback",
	"download",
	"draggable",
	"enctype",
	"enterkeyhint",
	"exportparts",
	"face",
	"for",
	"headers",
	"height",
	"hidden",
	"high",
	"href",
	"hreflang",
	"id",
	"inert",
	"inputmode",
	"integrity",
	"ismap",
	"kind",
	"label",
	"lang",
	"list",
	"loading",
	"loop",
	"low",
	"max",
	"maxlength",
	"media",
	"method",
	"min",
	"minlength",
	"multiple",
	"muted",
	"name",
	"nonce",
	"noshade",
	"novalidate",
	"nowrap",
	"open",
	"optimum",
	"part",
	"pattern",
	"placeholder",
	"playsinline",
	"popover",
	"popovertarget",
	"popovertargetaction",
	"poster",
	"preload",
	"pubdate",
	"radiogroup",
	"readonly",
	"rel",
	"required",
	"rev",
	"reversed",
	"role",
	"rows",
	"rowspan",
	"spellcheck",
	"scope",
	"selected",
	"shape",
	"size",
	"sizes",
	"slot",
	"span",
	"srclang",
	"start",
	"src",
	"srcset",
	"step",
	"style",
	"summary",
	"tabindex",
	"title",
	"translate",
	"type",
	"usemap",
	"valign",
	"value",
	"width",
	"wrap",
	"xmlns"
]);
const svg = freeze([
	"accent-height",
	"accumulate",
	"additive",
	"alignment-baseline",
	"amplitude",
	"ascent",
	"attributename",
	"attributetype",
	"azimuth",
	"basefrequency",
	"baseline-shift",
	"begin",
	"bias",
	"by",
	"class",
	"clip",
	"clippathunits",
	"clip-path",
	"clip-rule",
	"color",
	"color-interpolation",
	"color-interpolation-filters",
	"color-profile",
	"color-rendering",
	"cx",
	"cy",
	"d",
	"dx",
	"dy",
	"diffuseconstant",
	"direction",
	"display",
	"divisor",
	"dominant-baseline",
	"dur",
	"edgemode",
	"elevation",
	"end",
	"exponent",
	"fill",
	"fill-opacity",
	"fill-rule",
	"filter",
	"filterunits",
	"flood-color",
	"flood-opacity",
	"font-family",
	"font-size",
	"font-size-adjust",
	"font-stretch",
	"font-style",
	"font-variant",
	"font-weight",
	"fx",
	"fy",
	"g1",
	"g2",
	"glyph-name",
	"glyphref",
	"gradientunits",
	"gradienttransform",
	"height",
	"href",
	"id",
	"image-rendering",
	"in",
	"in2",
	"intercept",
	"k",
	"k1",
	"k2",
	"k3",
	"k4",
	"kerning",
	"keypoints",
	"keysplines",
	"keytimes",
	"lang",
	"lengthadjust",
	"letter-spacing",
	"kernelmatrix",
	"kernelunitlength",
	"lighting-color",
	"local",
	"marker-end",
	"marker-mid",
	"marker-start",
	"markerheight",
	"markerunits",
	"markerwidth",
	"maskcontentunits",
	"maskunits",
	"max",
	"mask",
	"mask-type",
	"media",
	"method",
	"mode",
	"min",
	"name",
	"numoctaves",
	"offset",
	"operator",
	"opacity",
	"order",
	"orient",
	"orientation",
	"origin",
	"overflow",
	"paint-order",
	"path",
	"pathlength",
	"patterncontentunits",
	"patterntransform",
	"patternunits",
	"pointer-events",
	"points",
	"preservealpha",
	"preserveaspectratio",
	"primitiveunits",
	"r",
	"rx",
	"ry",
	"radius",
	"refx",
	"refy",
	"repeatcount",
	"repeatdur",
	"restart",
	"result",
	"rotate",
	"scale",
	"seed",
	"shape-rendering",
	"slope",
	"specularconstant",
	"specularexponent",
	"spreadmethod",
	"startoffset",
	"stddeviation",
	"stitchtiles",
	"stop-color",
	"stop-opacity",
	"stroke-dasharray",
	"stroke-dashoffset",
	"stroke-linecap",
	"stroke-linejoin",
	"stroke-miterlimit",
	"stroke-opacity",
	"stroke",
	"stroke-width",
	"style",
	"surfacescale",
	"systemlanguage",
	"tabindex",
	"tablevalues",
	"targetx",
	"targety",
	"transform",
	"transform-origin",
	"text-anchor",
	"text-decoration",
	"text-orientation",
	"text-rendering",
	"textlength",
	"type",
	"u1",
	"u2",
	"unicode",
	"values",
	"vector-effect",
	"viewbox",
	"visibility",
	"version",
	"vert-adv-y",
	"vert-origin-x",
	"vert-origin-y",
	"width",
	"word-spacing",
	"wrap",
	"writing-mode",
	"xchannelselector",
	"ychannelselector",
	"x",
	"x1",
	"x2",
	"xmlns",
	"y",
	"y1",
	"y2",
	"z",
	"zoomandpan"
]);
const mathMl = freeze([
	"accent",
	"accentunder",
	"align",
	"bevelled",
	"close",
	"columnalign",
	"columnlines",
	"columnspacing",
	"columnspan",
	"denomalign",
	"depth",
	"dir",
	"display",
	"displaystyle",
	"encoding",
	"fence",
	"frame",
	"height",
	"href",
	"id",
	"largeop",
	"length",
	"linethickness",
	"lquote",
	"lspace",
	"mathbackground",
	"mathcolor",
	"mathsize",
	"mathvariant",
	"maxsize",
	"minsize",
	"movablelimits",
	"notation",
	"numalign",
	"open",
	"rowalign",
	"rowlines",
	"rowspacing",
	"rowspan",
	"rspace",
	"rquote",
	"scriptlevel",
	"scriptminsize",
	"scriptsizemultiplier",
	"selection",
	"separator",
	"separators",
	"stretchy",
	"subscriptshift",
	"supscriptshift",
	"symmetric",
	"voffset",
	"width",
	"xmlns"
]);
const xml$1 = freeze([
	"xlink:href",
	"xml:id",
	"xlink:title",
	"xml:space",
	"xmlns:xlink"
]);
const MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
const ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
const TMPLIT_EXPR = seal(/\${[\w\W]*/g);
const TMPL_MARKER = seal(/{{|}}|\${|<%|%>/);
const NON_WHITESPACE = seal(/[^\t\n\f\r ]/);
const NUL = seal(/\u0000/g);
const DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
const ARIA_ATTR = seal(/^aria-[\-\w]+$/);
const IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
const IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
const ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
const DOCTYPE_NAME = seal(/^html$/i);
const CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
const ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
const COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
const COMMENT_UNSAFE = seal(/<[/\w]|^-?>|--!?>|<!-$/g);
const FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
const SELF_CLOSING_TAG = seal(/\/>/i);
const ATTR_VALUE_BREAKOUT = seal(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i);
const LEADING_WHITESPACE = seal(/^[\r\n\t ]+/);
const NODE_TYPE = {
	element: 1,
	text: 3,
	processingInstruction: 7,
	comment: 8,
	document: 9,
	documentFragment: 11
};
const LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, [
	"style",
	"script",
	"xmp",
	"iframe",
	"noembed",
	"noframes",
	"plaintext",
	"noscript"
]));
const ESCAPABLE_TEXT_ELEMENTS = freeze(addToSet({}, ["textarea", "title"]));
const VOID_ELEMENTS = freeze(addToSet({}, [
	"area",
	"base",
	"basefont",
	"bgsound",
	"br",
	"col",
	"embed",
	"frame",
	"hr",
	"img",
	"input",
	"keygen",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
]));
const getGlobal = function getGlobal() {
	return typeof window === "undefined" ? null : window;
};
/**
* Creates a no-op policy for internal use only.
* Don't export this function outside this module!
* @param trustedTypes The policy factory.
* @param purifyHostElement The Script element used to load DOMPurify (to determine policy name suffix).
* @return The policy created (or null, if Trusted Types
* are not supported or creating the policy failed).
*/
const _createTrustedTypesPolicy = function _createTrustedTypesPolicy(trustedTypes, purifyHostElement) {
	if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
	let suffix = null;
	const ATTR_NAME = "data-tt-policy-suffix";
	if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
	const policyName = "dompurify" + (suffix ? "#" + suffix : "");
	try {
		return trustedTypes.createPolicy(policyName, {
			createHTML(html) {
				return html;
			},
			createScriptURL(scriptUrl) {
				return scriptUrl;
			}
		});
	} catch (_) {
		console.warn("TrustedTypes policy " + policyName + " could not be created.");
		return null;
	}
};
const _createHooksMap = function _createHooksMap() {
	return {
		afterSanitizeAttributes: [],
		afterSanitizeElements: [],
		afterSanitizeShadowDOM: [],
		beforeSanitizeAttributes: [],
		beforeSanitizeElements: [],
		beforeSanitizeShadowDOM: [],
		uponSanitizeAttribute: [],
		uponSanitizeElement: [],
		uponSanitizeShadowNode: []
	};
};
/**
* Resolve a set-valued configuration option.
*
* @param cfg the cloned, prototype-free configuration object
* @param key the configuration property to read
* @param fallback the set to use when the option is absent or not an array
* @param options case transform, and an optional base set to extend a copy of
* @returns a fresh set built from cfg[key], or the fallback
*/
const _resolveSetOption = function _resolveSetOption(cfg, key, fallback, options) {
	return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options.base ? cloneSet(options.base) : {}, cfg[key], options.transform) : fallback;
};
/**
* Resolve an object-valued configuration option.
*
* @param cfg the cloned, prototype-free configuration object
* @param key the configuration property to read
* @param fallback the read-only value to use when the option is absent
* @returns a prototype-free clone of cfg[key], or the fallback
*/
const _resolveObjectOption = function _resolveObjectOption(cfg, key, fallback) {
	const value = objectHasOwnProperty(cfg, key) ? cfg[key] : void 0;
	return value && typeof value === "object" ? clone(value) : fallback;
};
function createDOMPurify() {
	let window = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
	const DOMPurify = (root) => createDOMPurify(root);
	DOMPurify.version = "3.5.1";
	DOMPurify.removed = [];
	if (!window || !window.document || window.document.nodeType !== NODE_TYPE.document || !window.Element) {
		DOMPurify.isSupported = false;
		return DOMPurify;
	}
	let document = window.document;
	const originalDocument = document;
	const currentScript = originalDocument.currentScript;
	const HTMLTemplateElement = window.HTMLTemplateElement, Node = window.Node, Element = window.Element, NodeFilter = window.NodeFilter, DOMParser = window.DOMParser, MutationObserver = window.MutationObserver, trustedTypes = window.trustedTypes;
	const ElementPrototype = Element.prototype;
	const remove = lookupGetter(ElementPrototype, "remove");
	const removeChild = lookupGetter(ElementPrototype, "removeChild");
	const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
	const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
	const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
	const getParentNode = lookupGetter(ElementPrototype, "parentNode");
	const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
	const getAttributes = lookupGetter(ElementPrototype, "attributes");
	const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeType") : null;
	const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeName") : null;
	const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, "ownerDocument") : null;
	const _readNodeType = function _readNodeType(node) {
		return getNodeType ? getNodeType(node) : node.nodeType;
	};
	const _readNodeName = function _readNodeName(node) {
		return getNodeName ? getNodeName(node) : node.nodeName;
	};
	const getNamespaceURI = lookupAccessor(ElementPrototype, "namespaceURI");
	const _readNamespaceURI = function _readNamespaceURI(element) {
		return getNamespaceURI ? getNamespaceURI(element) : element.namespaceURI;
	};
	const _readAttributes = function _readAttributes(node) {
		return _readNodeType(node) === NODE_TYPE.element ? getAttributes(node) : null;
	};
	if (typeof HTMLTemplateElement === "function") {
		const template = document.createElement("template");
		if (template.content && template.content.ownerDocument) document = template.content.ownerDocument;
	}
	let trustedTypesPolicy;
	let emptyHTML = "";
	let defaultTrustedTypesPolicy;
	let defaultTrustedTypesPolicyResolved = false;
	let IN_TRUSTED_TYPES_POLICY = 0;
	const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy() {
		if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate("A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the \"DOMPurify and Trusted Types\" section of the README.");
	};
	const _createTrustedHTML = function _createTrustedHTML(html) {
		_assertNotInTrustedTypesPolicy();
		IN_TRUSTED_TYPES_POLICY++;
		try {
			return trustedTypesPolicy.createHTML(html);
		} finally {
			IN_TRUSTED_TYPES_POLICY--;
		}
	};
	const _signOutput = function _signOutput(html) {
		return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(html) : html;
	};
	const _createTrustedScriptURL = function _createTrustedScriptURL(scriptUrl) {
		_assertNotInTrustedTypesPolicy();
		IN_TRUSTED_TYPES_POLICY++;
		try {
			return trustedTypesPolicy.createScriptURL(scriptUrl);
		} finally {
			IN_TRUSTED_TYPES_POLICY--;
		}
	};
	const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy() {
		if (!defaultTrustedTypesPolicyResolved) {
			defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
			defaultTrustedTypesPolicyResolved = true;
		}
		return defaultTrustedTypesPolicy;
	};
	const _document = document, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
	const importNode = originalDocument.importNode;
	let hooks = _createHooksMap();
	/**
	* Expose whether this browser supports running the full DOMPurify.
	*/
	DOMPurify.isSupported = typeof entries === "function" && typeof getParentNode === "function" && implementation && implementation.createHTMLDocument !== void 0;
	const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
	let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
	/**
	* We consider the elements and attributes below to be safe. Ideally
	* don't add any new ones but feel free to remove unwanted ones.
	*/
	let ALLOWED_TAGS = null;
	const DEFAULT_ALLOWED_TAGS = addToSet({}, [
		...html$1,
		...svg$1,
		...svgFilters,
		...mathMl$1,
		...text
	]);
	let ALLOWED_ATTR = null;
	const DEFAULT_ALLOWED_ATTR = addToSet({}, [
		...html,
		...svg,
		...mathMl,
		...xml$1
	]);
	let CUSTOM_ELEMENT_HANDLING = null;
	let FORBID_TAGS = null;
	let FORBID_ATTR = null;
	const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
		tagCheck: {
			writable: true,
			configurable: false,
			enumerable: true,
			value: null
		},
		attributeCheck: {
			writable: true,
			configurable: false,
			enumerable: true,
			value: null
		}
	}));
	let ALLOW_ARIA_ATTR = true;
	let ALLOW_DATA_ATTR = true;
	let ALLOW_UNKNOWN_PROTOCOLS = false;
	let ALLOW_SELF_CLOSE_IN_ATTR = true;
	let SAFE_FOR_TEMPLATES = false;
	let SAFE_FOR_XML = true;
	let WHOLE_DOCUMENT = false;
	let SET_CONFIG = false;
	let SET_CONFIG_ALLOWED_TAGS = null;
	let SET_CONFIG_ALLOWED_ATTR = null;
	let FORCE_BODY = false;
	let RETURN_DOM = false;
	let RETURN_DOM_FRAGMENT = false;
	let RETURN_TRUSTED_TYPE = false;
	let SANITIZE_DOM = true;
	let SANITIZE_NAMED_PROPS = false;
	const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
	let KEEP_CONTENT = true;
	let IN_PLACE = false;
	let IN_PLACE_VISITED = null;
	let IN_PLACE_RETURNS = null;
	let USE_PROFILES = false;
	let FORBID_CONTENTS = null;
	const DEFAULT_FORBID_CONTENTS = addToSet({}, [
		"annotation-xml",
		"audio",
		"colgroup",
		"desc",
		"foreignobject",
		"head",
		"iframe",
		"math",
		"mi",
		"mn",
		"mo",
		"ms",
		"mtext",
		"noembed",
		"noframes",
		"noscript",
		"plaintext",
		"script",
		"selectedcontent",
		"style",
		"svg",
		"template",
		"thead",
		"title",
		"video",
		"xmp"
	]);
	let DATA_URI_TAGS = null;
	const DEFAULT_DATA_URI_TAGS = addToSet({}, [
		"audio",
		"video",
		"img",
		"source",
		"image",
		"track"
	]);
	let URI_SAFE_ATTRIBUTES = null;
	const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
		"alt",
		"class",
		"for",
		"id",
		"label",
		"name",
		"pattern",
		"placeholder",
		"role",
		"summary",
		"title",
		"value",
		"style",
		"xmlns"
	]);
	const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
	const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
	const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
	let NAMESPACE = HTML_NAMESPACE;
	let IS_EMPTY_INPUT = false;
	let ALLOWED_NAMESPACES = null;
	const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
		MATHML_NAMESPACE,
		SVG_NAMESPACE,
		HTML_NAMESPACE
	], stringToString);
	const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze(addToSet({}, [
		"mi",
		"mo",
		"mn",
		"ms",
		"mtext"
	]));
	let MATHML_TEXT_INTEGRATION_POINTS = null;
	const DEFAULT_HTML_INTEGRATION_POINTS = freeze(addToSet({}, ["annotation-xml"]));
	let HTML_INTEGRATION_POINTS = null;
	const DEFAULT_CUSTOM_ELEMENT_HANDLING = freeze(create(null));
	const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
		"title",
		"style",
		"font",
		"a",
		"script"
	]);
	let PARSER_MEDIA_TYPE = null;
	const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
	const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
	let transformCaseFunc = null;
	let CONFIG = null;
	let ACTIVE_CONFIG = null;
	const formElement = document.createElement("form");
	const isRegexOrFunction = function isRegexOrFunction(testValue) {
		return testValue instanceof RegExp || testValue instanceof Function;
	};
	/**
	* _parseConfig
	*
	* @param cfg optional config literal
	*/
	const _parseConfig = function _parseConfig() {
		let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		if (!cfg || typeof cfg !== "object") cfg = {};
		cfg = clone(cfg);
		PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
		transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
		ALLOWED_TAGS = _resolveSetOption(cfg, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
		ALLOWED_ATTR = _resolveSetOption(cfg, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
		ALLOWED_NAMESPACES = _resolveSetOption(cfg, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
		URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
			transform: transformCaseFunc,
			base: DEFAULT_URI_SAFE_ATTRIBUTES
		});
		DATA_URI_TAGS = _resolveSetOption(cfg, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
			transform: transformCaseFunc,
			base: DEFAULT_DATA_URI_TAGS
		});
		FORBID_CONTENTS = _resolveSetOption(cfg, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
		FORBID_TAGS = _resolveSetOption(cfg, "FORBID_TAGS", create(null), { transform: transformCaseFunc });
		FORBID_ATTR = _resolveSetOption(cfg, "FORBID_ATTR", create(null), { transform: transformCaseFunc });
		USE_PROFILES = objectHasOwnProperty(cfg, "USE_PROFILES") ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === "object" ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
		ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false;
		ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false;
		ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false;
		ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false;
		SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false;
		SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false;
		WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false;
		RETURN_DOM = cfg.RETURN_DOM || false;
		RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false;
		RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false;
		FORCE_BODY = cfg.FORCE_BODY || false;
		SANITIZE_DOM = cfg.SANITIZE_DOM !== false;
		SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false;
		KEEP_CONTENT = cfg.KEEP_CONTENT !== false;
		IN_PLACE = cfg.IN_PLACE || false;
		IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
		NAMESPACE = typeof cfg.NAMESPACE === "string" ? cfg.NAMESPACE : HTML_NAMESPACE;
		MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, "MATHML_TEXT_INTEGRATION_POINTS", DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
		HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, "HTML_INTEGRATION_POINTS", DEFAULT_HTML_INTEGRATION_POINTS);
		const customElementHandling = _resolveObjectOption(cfg, "CUSTOM_ELEMENT_HANDLING", DEFAULT_CUSTOM_ELEMENT_HANDLING);
		CUSTOM_ELEMENT_HANDLING = create(null);
		if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
		if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
		if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
		seal(CUSTOM_ELEMENT_HANDLING);
		if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
		if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
		if (USE_PROFILES) {
			if ((objectHasOwnProperty(cfg, "ALLOWED_TAGS") || objectHasOwnProperty(cfg, "ALLOWED_ATTR")) && typeof console !== "undefined" && typeof console.warn === "function") console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.");
			ALLOWED_TAGS = addToSet({}, text);
			ALLOWED_ATTR = create(null);
			if (USE_PROFILES.html === true) {
				addToSet(ALLOWED_TAGS, html$1);
				addToSet(ALLOWED_ATTR, html);
			}
			if (USE_PROFILES.svg === true) {
				addToSet(ALLOWED_TAGS, svg$1);
				addToSet(ALLOWED_ATTR, svg);
				addToSet(ALLOWED_ATTR, xml$1);
			}
			if (USE_PROFILES.svgFilters === true) {
				addToSet(ALLOWED_TAGS, svgFilters);
				addToSet(ALLOWED_ATTR, svg);
				addToSet(ALLOWED_ATTR, xml$1);
			}
			if (USE_PROFILES.mathMl === true) {
				addToSet(ALLOWED_TAGS, mathMl$1);
				addToSet(ALLOWED_ATTR, mathMl);
				addToSet(ALLOWED_ATTR, xml$1);
			}
		}
		EXTRA_ELEMENT_HANDLING.tagCheck = null;
		EXTRA_ELEMENT_HANDLING.attributeCheck = null;
		if (objectHasOwnProperty(cfg, "ADD_TAGS")) {
			if (typeof cfg.ADD_TAGS === "function") EXTRA_ELEMENT_HANDLING.tagCheck = cfg.ADD_TAGS;
			else if (arrayIsArray(cfg.ADD_TAGS)) {
				if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = cloneSet(ALLOWED_TAGS);
				addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
			}
		}
		if (objectHasOwnProperty(cfg, "ADD_ATTR")) {
			if (typeof cfg.ADD_ATTR === "function") EXTRA_ELEMENT_HANDLING.attributeCheck = cfg.ADD_ATTR;
			else if (arrayIsArray(cfg.ADD_ATTR)) {
				if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = cloneSet(ALLOWED_ATTR);
				addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
			}
		}
		if (objectHasOwnProperty(cfg, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
			if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = cloneSet(FORBID_CONTENTS);
			addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
		}
		if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
		if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
			"html",
			"head",
			"body"
		]);
		if (ALLOWED_TAGS.table) {
			ALLOWED_TAGS.tbody = true;
			delete FORBID_TAGS.tbody;
		}
		if (cfg.TRUSTED_TYPES_POLICY) {
			if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate("TRUSTED_TYPES_POLICY configuration option must provide a \"createHTML\" hook.");
			if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate("TRUSTED_TYPES_POLICY configuration option must provide a \"createScriptURL\" hook.");
			const previousTrustedTypesPolicy = trustedTypesPolicy;
			trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
			try {
				emptyHTML = _createTrustedHTML("");
			} catch (error) {
				trustedTypesPolicy = previousTrustedTypesPolicy;
				throw error;
			}
		} else if (cfg.TRUSTED_TYPES_POLICY === null) {
			trustedTypesPolicy = void 0;
			emptyHTML = "";
		} else {
			if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
			if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
		}
		CONFIG = freeze(cfg);
	};
	const ALL_SVG_TAGS = addToSet({}, [
		...svg$1,
		...svgFilters,
		...svgDisallowed
	]);
	const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
	/**
	* Namespace rules for an element in the SVG namespace.
	*
	* @param tagName the element's lowercase tag name
	* @param parentNamespace the (possibly simulated) parent's namespace
	* @param parentTagName the parent's lowercase tag name
	* @returns true if a spec-compliant parser could produce this element
	*/
	const _checkSvgNamespace = function _checkSvgNamespace(tagName, parentNamespace, parentTagName) {
		if (parentNamespace === HTML_NAMESPACE) return tagName === "svg";
		if (parentNamespace === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
		return Boolean(ALL_SVG_TAGS[tagName]);
	};
	/**
	* Namespace rules for an element in the MathML namespace.
	*
	* @param tagName the element's lowercase tag name
	* @param parentNamespace the (possibly simulated) parent's namespace
	* @param parentTagName the parent's lowercase tag name
	* @returns true if a spec-compliant parser could produce this element
	*/
	const _checkMathMlNamespace = function _checkMathMlNamespace(tagName, parentNamespace, parentTagName) {
		if (parentNamespace === HTML_NAMESPACE) return tagName === "math";
		if (parentNamespace === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
		return Boolean(ALL_MATHML_TAGS[tagName]);
	};
	/**
	* Namespace rules for an element in the HTML namespace.
	*
	* @param tagName the element's lowercase tag name
	* @param parentNamespace the (possibly simulated) parent's namespace
	* @param parentTagName the parent's lowercase tag name
	* @returns true if a spec-compliant parser could produce this element
	*/
	const _checkHtmlNamespace = function _checkHtmlNamespace(tagName, parentNamespace, parentTagName) {
		if (parentNamespace === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
		if (parentNamespace === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
		return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
	};
	/**
	* @param element a DOM element whose namespace is being checked
	* @returns Return false if the element has a
	*  namespace that a spec-compliant parser would never
	*  return. Return true otherwise.
	*/
	const _checkValidNamespace = function _checkValidNamespace(element) {
		const elementNamespace = _readNamespaceURI(element);
		const tagName = stringToLowerCase(_readNodeName(element));
		const parentNode = getParentNode(element);
		let parentNamespace = NAMESPACE;
		let parentTagName = "template";
		if (parentNode && _readNodeType(parentNode) === NODE_TYPE.element) {
			parentNamespace = _readNamespaceURI(parentNode);
			parentTagName = stringToLowerCase(_readNodeName(parentNode));
		}
		if (!ALLOWED_NAMESPACES[elementNamespace]) return false;
		if (elementNamespace === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parentNamespace, parentTagName);
		if (elementNamespace === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parentNamespace, parentTagName);
		if (elementNamespace === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parentNamespace, parentTagName);
		return PARSER_MEDIA_TYPE === "application/xhtml+xml";
	};
	/**
	* _forceRemove
	*
	* @param node a DOM node
	*/
	const _forceRemove = function _forceRemove(node) {
		arrayPush(DOMPurify.removed, { element: node });
		_unmarkVisited(node);
		try {
			getParentNode(node).removeChild(node);
		} catch (_) {
			remove(node);
			if (!getParentNode(node)) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
		}
	};
	/**
	* Removes an Attr node as that exact node, without book-keeping. Name-based
	* removal lowercases the name in HTML documents and would miss a
	* case-preserved one such as `ONERROR`, so it is only the fallback for
	* clobbered or detached nodes.
	*
	* @param element the element to strip the attribute from
	* @param attribute the Attr node to remove
	* @param name the attribute's name, for the fallback path
	*/
	const _stripAttributeNode = function _stripAttributeNode(element, attribute, name) {
		try {
			removeAttributeNode(element, attribute);
		} catch (_) {
			try {
				element.removeAttribute(name);
			} catch (_) {}
		}
	};
	/**
	* Fail-closed teardown of an in-place root: strip every disallowed attribute
	* in the subtree first, so nothing armed is left behind, then remove all
	* children and the root's own attributes.
	*
	* @param root the in-place root to empty
	*/
	const _neutralizeRoot = function _neutralizeRoot(root) {
		_neutralizeSubtree(root);
		const childNodes = getChildNodes(root);
		if (childNodes) arrayForEach(arraySlice(childNodes), (child) => {
			try {
				removeChild(root, child);
			} catch (_) {}
		});
		if (_readNodeType(root) === NODE_TYPE.element) _stripAttributes(root, false);
	};
	/**
	* Removes an attribute, preferably as its exact Attr node: name-based
	* removal lowercases the name in HTML documents and misses case-preserved
	* names, e.g. from imported XHTML.
	*
	* @param name an Attribute name
	* @param element a DOM node
	* @param attr the exact Attr node to remove, when the caller has it
	*/
	const _removeAttribute = function _removeAttribute(name, element, attr) {
		if (!attr) try {
			attr = element.getAttributeNode(name);
		} catch (_) {
			attr = null;
		}
		arrayPush(DOMPurify.removed, {
			attribute: attr || null,
			from: element
		});
		if (attr) _stripAttributeNode(element, attr, name);
		else try {
			element.removeAttribute(name);
		} catch (_) {}
		if (name === "is") {
			if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
				_forceRemove(element);
			} catch (_) {}
			else try {
				element.setAttribute(name, "");
			} catch (_) {}
		}
	};
	/**
	* Removes an element's attributes without book-keeping. Used to neutralize
	* nodes discarded from an in-place tree.
	*
	* @param element the element to strip
	* @param keepAllowed whether attributes on the allowlist stay
	*/
	const _stripAttributes = function _stripAttributes(element, keepAllowed) {
		const attributes = getAttributes(element);
		if (!attributes) return;
		for (let i = attributes.length - 1; i >= 0; --i) {
			const attribute = attributes[i];
			const name = attribute && attribute.name;
			if (typeof name === "string" && !(keepAllowed && ALLOWED_ATTR[transformCaseFunc(name)])) _stripAttributeNode(element, attribute, name);
		}
	};
	/**
	* Iterative depth-first walk, so deep trees cannot overflow the call stack,
	* reading through the cached getters, so clobbering cannot hide children.
	* When `visit` returns false, the node's children are skipped. With
	* `intoShadow`, open shadow roots are walked after their host's children.
	*
	* @param root where to start
	* @param visit called for every node
	* @param intoShadow whether to enter open shadow roots
	*/
	const _walkTree = function _walkTree(root, visit) {
		let intoShadow = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
		const stack = [root];
		while (stack.length > 0) {
			const node = stack.pop();
			if (visit(node) === false) continue;
			if (intoShadow && _readNodeType(node) === NODE_TYPE.element) {
				const shadowRoot = getShadowRoot(node);
				if (_isDocumentFragment(shadowRoot)) stack.push(shadowRoot);
			}
			const childNodes = getChildNodes(node);
			if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
		}
	};
	/**
	* Strips disallowed attributes from every element of a discarded subtree,
	* so a handler that is already queued (a loading image) cannot fire.
	*
	* @param root the root of a removed subtree
	*/
	const _neutralizeSubtree = function _neutralizeSubtree(root) {
		_walkTree(root, (node) => {
			if (_readNodeType(node) === NODE_TYPE.element) _stripAttributes(node, true);
		});
	};
	/**
	* All nodes under `root`, root first, including open shadow roots. Template
	* content is not entered, it is inert.
	*
	* @param root the in-place root
	* @return the nodes
	*/
	const _collectLiveNodes = function _collectLiveNodes(root) {
		const nodes = [];
		_walkTree(root, (node) => {
			nodes.push(node);
		}, true);
		return nodes;
	};
	/**
	* Watches every <selectedcontent> under the in-place root. The engine
	* re-mirrors the selected <option> into it whenever the walk changes the
	* selection, and drops the previous copy armed and otherwise out of reach.
	*
	* @param before the root's nodes, collected before the walk
	* @return the observer, or null if there is nothing to watch
	*/
	const _observeMirrorTargets = function _observeMirrorTargets(before) {
		let observer = null;
		if (!MutationObserver) return observer;
		arrayForEach(before, (node) => {
			if (_readNodeType(node) === NODE_TYPE.element && transformCaseFunc(_readNodeName(node)) === "selectedcontent") {
				observer = observer || new MutationObserver(() => void 0);
				observer.observe(node, { childList: true });
			}
		});
		return observer;
	};
	/**
	* Neutralizes every mirror copy that entered or left a watched
	* <selectedcontent>, wherever it is now.
	*
	* @param observer the observer from _observeMirrorTargets
	*/
	const _neutralizeMirrorCopies = function _neutralizeMirrorCopies(observer) {
		arrayForEach(observer.takeRecords(), (record) => {
			arrayForEach(record.addedNodes, _neutralizeSubtree);
			arrayForEach(record.removedNodes, _neutralizeSubtree);
		});
		observer.disconnect();
	};
	/**
	* Strips disallowed attributes from every element that was under the
	* in-place root when the call started and no longer is, whatever removed
	* or moved it.
	*
	* @param root the in-place root
	* @param before the root's nodes, collected before the walk
	*/
	const _neutralizeEscapedElements = function _neutralizeEscapedElements(root, before) {
		const reachable = setCreate();
		arrayForEach(_collectLiveNodes(root), (node) => {
			if (_readNodeType(node) === NODE_TYPE.element) setAdd(reachable, node);
		});
		arrayForEach(before, (node) => {
			if (_readNodeType(node) === NODE_TYPE.element && !setHas(reachable, node)) _stripAttributes(node, true);
		});
	};
	/**
	* Neutralizes everything that left the in-place tree during the call: what
	* DOMPurify removed, and what hooks or custom elements removed or moved out.
	*
	* @param root the in-place root
	* @param before the root's nodes, collected before the walk
	* @return true if the root itself was removed
	*/
	const _neutralizeDiscarded = function _neutralizeDiscarded(root, before) {
		let rootRemoved = false;
		arrayForEach(DOMPurify.removed, (entry) => {
			if (entry.element) {
				rootRemoved = rootRemoved || entry.element === root;
				_neutralizeSubtree(entry.element);
			}
		});
		_neutralizeEscapedElements(root, before);
		return rootRemoved;
	};
	/**
	* Fail-closed teardown of an in-place tree that cannot be returned: empties
	* the root and neutralizes everything that was under it, open shadow roots
	* included.
	*
	* @param root the in-place root
	* @param before the root's nodes, collected before the walk
	*/
	const _failClosed = function _failClosed(root, before) {
		_neutralizeRoot(root);
		_neutralizeDiscarded(root, before);
	};
	const MAX_UNVISITED_ROUNDS = 8;
	/**
	* The walk only moves forward, so a node moved to a position it already
	* passed is never visited. Give every original node that is still in the
	* tree but unvisited the normal treatment, hooks included. Nodes created
	* during the call are left alone. Fails closed if the tree keeps changing.
	*
	* @param root the in-place root
	* @param before the root's nodes, collected before the walk
	*/
	const _sanitizeUnvisitedNodes = function _sanitizeUnvisitedNodes(root, before) {
		const visited = IN_PLACE_VISITED;
		let original = null;
		const getOriginal = () => {
			if (!original) {
				original = setCreate();
				arrayForEach(before, (beforeNode) => {
					setAdd(original, beforeNode);
				});
			}
			return original;
		};
		for (let round = 0;; round++) {
			const live = _collectLiveNodes(root);
			const containers = [root];
			let pending = false;
			arrayForEach(live, (node) => {
				if (_readNodeType(node) === NODE_TYPE.documentFragment) arrayPush(containers, node);
				else if (!pending && !setHas(visited, node)) pending = setHas(getOriginal(), node);
			});
			if (!pending) return;
			if (round >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate("the tree kept changing during in-place sanitization; refusing to return it");
			arrayForEach(containers, (container, index) => {
				_sanitizeUnvisitedIn(container, index > 0, root, getOriginal());
			});
		}
	};
	/**
	* One _sanitizeUnvisitedNodes pass over the root or an open shadow root.
	*
	* @param container the root or an open shadow root
	* @param inShadow whether container is a shadow root
	* @param root the in-place root
	* @param original the root's nodes collected before the walk, as a set
	*/
	const _sanitizeUnvisitedIn = function _sanitizeUnvisitedIn(container, inShadow, root, original) {
		const iterator = _createNodeIterator(container);
		let node;
		while (node = iterator.nextNode()) {
			if (!setHas(original, node) || setHas(IN_PLACE_VISITED, node)) continue;
			if (inShadow) _executeHooks(hooks.uponSanitizeShadowNode, node, null);
			_sanitizeNode(node, root);
		}
	};
	/**
	* Records that _sanitizeElements processed `node`. No-op outside IN_PLACE.
	* Fails closed when a node that left the tree comes back too often.
	*
	* @param node the node being processed
	*/
	const _markVisited = function _markVisited(node) {
		if (!IN_PLACE_VISITED) return;
		setAdd(IN_PLACE_VISITED, node);
		const returns = mapGet(IN_PLACE_RETURNS, node);
		if (returns === void 0) return;
		if (returns >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate("the tree kept changing during in-place sanitization; refusing to return it");
		mapSet(IN_PLACE_RETURNS, node, returns + 1);
	};
	/**
	* Forgets that `node` was processed: it was removed or detached. If a hook
	* or custom element puts it back, _sanitizeUnvisitedNodes handles it again.
	*
	* @param node the node that left the tree
	*/
	const _unmarkVisited = function _unmarkVisited(node) {
		if (!IN_PLACE_VISITED) return;
		setDelete(IN_PLACE_VISITED, node);
		if (mapGet(IN_PLACE_RETURNS, node) === void 0) mapSet(IN_PLACE_RETURNS, node, 0);
	};
	/**
	* Patch-linkage attributes (declarative partial updates): `patchsrc`
	* always, `for` everywhere except on <label> and <output>. Gated on
	* SAFE_FOR_XML. Shared by the IN_PLACE pre-pass and _isValidAttribute.
	*
	* @param lcName the transformCaseFunc'd attribute name
	* @param lcTag the transformCaseFunc'd tag name of the carrying element
	* @return true if the attribute is patch linkage and must be dropped
	*/
	const _isPatchLinkageAttribute = function _isPatchLinkageAttribute(lcName, lcTag) {
		if (!SAFE_FOR_XML) return false;
		if (lcName === "patchsrc") return true;
		return lcName === "for" && lcTag !== "label" && lcTag !== "output";
	};
	/**
	* IN_PLACE pre-pass: sever all patch linkage before the walk, so no patch
	* can fire mid-walk into a part of the tree the walker already passed.
	* Removes range markers (processing instructions, comments with markup)
	* and strips linkage attributes. It cannot undo a patch that already fired.
	*
	* TODO: if the shipped feature can patch through `for` on <label>/<output>,
	* drop that pair here too.
	*
	* @param root the in-place root to sweep
	*/
	const _neutralizePatchLinkage = function _neutralizePatchLinkage(root) {
		if (!SAFE_FOR_XML) return;
		_walkTree(root, (node) => {
			const nodeType = _readNodeType(node);
			if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
				try {
					remove(node);
				} catch (_) {}
				return false;
			}
			if (nodeType === NODE_TYPE.element) {
				const element = node;
				const lcTag = transformCaseFunc(_readNodeName(node));
				try {
					if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
					if (element.hasAttribute && element.hasAttribute("for") && _isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
				} catch (_) {}
			}
			return true;
		});
	};
	/**
	* _initDocument
	*
	* @param dirty - a string of dirty markup
	* @return a DOM, filled with the dirty markup
	*/
	const _initDocument = function _initDocument(dirty) {
		let doc = null;
		let leadingWhitespace = null;
		if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
		else {
			const matches = stringMatch(dirty, LEADING_WHITESPACE);
			leadingWhitespace = matches && matches[0];
		}
		if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = "<html xmlns=\"http://www.w3.org/1999/xhtml\"><head></head><body>" + dirty + "</body></html>";
		const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
		if (NAMESPACE === HTML_NAMESPACE) try {
			doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
		} catch (_) {}
		if (!doc || !doc.documentElement) {
			doc = implementation.createDocument(NAMESPACE, "template", null);
			try {
				doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
			} catch (_) {}
		}
		const body = doc.body || doc.documentElement;
		if (dirty && leadingWhitespace) body.insertBefore(document.createTextNode(leadingWhitespace), body.childNodes[0] || null);
		if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
		return WHOLE_DOCUMENT ? doc.documentElement : body;
	};
	/**
	* Creates a NodeIterator over `root`. ownerDocument is read through the
	* cached getter: a form child named "ownerDocument" shadows the direct
	* read and would make createNodeIterator throw.
	*
	* @param root The node to start traversing on.
	* @param characterDataOnly whether to skip elements
	* @return The created NodeIterator
	*/
	const _createNodeIterator = function _createNodeIterator(root) {
		let characterDataOnly = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : false;
		const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
		return createNodeIterator.call(doc || root, root, (characterDataOnly ? 0 : NodeFilter.SHOW_ELEMENT) | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
	};
	/**
	* Replace template expression syntax (mustache, ERB, template
	* literal) with a space; shared by all SAFE_FOR_TEMPLATES scrub
	* sites. Order matters: mustache, then ERB, then template literal.
	*
	* @param value the string to scrub
	* @returns the scrubbed string
	*/
	const _stripTemplateExpressions = function _stripTemplateExpressions(value) {
		value = stringReplace(value, MUSTACHE_EXPR$1, " ");
		value = stringReplace(value, ERB_EXPR$1, " ");
		value = stringReplace(value, TMPLIT_EXPR$1, " ");
		return value;
	};
	/**
	* Strips template expressions from the character data under `node`,
	* template contents included. Runs after the walk, since an expression can
	* also form when a removed element leaves two text nodes adjacent. Works on
	* the nodes rather than on markup, which keeps node references intact and
	* sees `<%` unescaped. Attribute values are handled in _sanitizeAttributes.
	*
	* @param node The root element whose character data should be scrubbed.
	*/
	const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
		var _node$querySelectorAl;
		_scrubOwnCharacterData(node);
		const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
		if (templates) arrayForEach(templates, (tmpl) => {
			if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
		});
	};
	const TABLE_STRUCTURE = "table,tbody,thead,tfoot,tr,colgroup";
	const TABLE_CONTENT = addToSet({}, [
		"caption",
		"colgroup",
		"col",
		"thead",
		"tbody",
		"tfoot",
		"tr",
		"td",
		"th",
		"style",
		"script",
		"template"
	]);
	/**
	* Moves content the HTML parser would foster-parent to where it would put
	* it: in front of the table. Only a tree the parser did not build, or one
	* changed after the parse, holds such content. Without this, a reparse
	* reorders the text and can join fragments that were not neighbours.
	*
	* @param root The root whose tables should be checked.
	*/
	const _fosterTableContent = function _fosterTableContent(root) {
		var _root$querySelectorAl;
		if (PARSER_MEDIA_TYPE === "application/xhtml+xml") return;
		const structures = (_root$querySelectorAl = root.querySelectorAll) === null || _root$querySelectorAl === void 0 ? void 0 : _root$querySelectorAl.call(root, TABLE_STRUCTURE);
		if (!structures || structures.length === 0) return;
		arrayForEach(structures, (structure) => {
			arrayForEach(arraySlice(getChildNodes(structure)), (child) => {
				const nodeType = _readNodeType(child);
				if (!(nodeType === NODE_TYPE.text ? regExpTest(NON_WHITESPACE, child.data) : nodeType === NODE_TYPE.element && !TABLE_CONTENT[stringToLowerCase(_readNodeName(child))])) return;
				let table = structure;
				while (table && stringToLowerCase(_readNodeName(table)) !== "table") table = table === root ? null : getParentNode(table);
				const tableParent = table && table !== root ? getParentNode(table) : null;
				if (tableParent) try {
					tableParent.insertBefore(child, table);
				} catch (_) {}
			});
		});
	};
	/**
	* Normalizes `node` and strips template expressions from its own character
	* data. Template contents and shadow roots are not entered, their own
	* _sanitizeShadowDOM call scrubs them.
	*
	* @param node The root whose own character data should be scrubbed.
	*/
	const _scrubOwnCharacterData = function _scrubOwnCharacterData(node) {
		_fosterTableContent(node);
		node.normalize();
		const walker = _createNodeIterator(node, true);
		let previousText = null;
		let currentNode = walker.nextNode();
		while (currentNode) {
			let data = currentNode.data;
			if (regExpTest(NUL, data)) {
				data = stringReplace(data, NUL, "");
				currentNode.data = data;
			}
			if (regExpTest(TMPL_MARKER, data)) {
				data = _stripTemplateExpressions(data);
				currentNode.data = data;
			}
			if (data && _readNodeType(currentNode) === NODE_TYPE.text) {
				if (previousText) {
					const tail = previousText.data;
					const boundary = tail[tail.length - 1] + data[0];
					if (regExpTest(TMPL_MARKER, boundary)) previousText.data = _stripTemplateExpressions(tail + data[0]);
				}
				previousText = currentNode;
			}
			currentNode = walker.nextNode();
		}
	};
	/**
	* Detects DOM clobbering on a form, the only element whose named children
	* shadow its own properties. Each probe compares a direct read with what
	* the property has to be.
	*
	* @param element element to check for clobbering attacks
	* @return true if clobbered, false if safe
	*/
	const _isClobbered = function _isClobbered(element) {
		const realTagName = getNodeName ? getNodeName(element) : null;
		if (typeof realTagName !== "string") return false;
		if (transformCaseFunc(realTagName) !== "form") return false;
		return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
	};
	/**
	* Reads nodeType through the cached getter, so the result holds for nodes
	* from any realm (GHSA-4w3q-35jp-p934) and cannot be clobbered.
	*
	* @param value anything
	* @return the node type, or null if value is not a DOM node
	*/
	const _nodeTypeOf = function _nodeTypeOf(value) {
		if (!getNodeType || typeof value !== "object" || value === null) return null;
		try {
			const nodeType = getNodeType(value);
			return typeof nodeType === "number" ? nodeType : null;
		} catch (_) {
			return null;
		}
	};
	const _isDocumentFragment = function _isDocumentFragment(value) {
		return _nodeTypeOf(value) === NODE_TYPE.documentFragment;
	};
	const _isNode = function _isNode(value) {
		return _nodeTypeOf(value) !== null;
	};
	function _executeHooks(hooks, currentNode, data) {
		if (hooks.length === 0) return;
		arrayForEach(hooks, (hook) => {
			hook.call(DOMPurify, currentNode, data, CONFIG);
		});
	}
	/**
	* Elements in a state the HTML parser never produces: a void element with
	* children, a text-only element with an element child or, for literal-text
	* elements, with markup-like text. See VOID_ELEMENTS, LITERAL_TEXT_ELEMENTS
	* and ESCAPABLE_TEXT_ELEMENTS. Reads textContent, as an XML document
	* escapes innerHTML. Elements only: a processing instruction's nodeName is
	* its target and can collide with these names.
	*
	* @param currentNode the element to inspect
	* @param tagName the element's transformCaseFunc'd tag name
	* @return true if the element must be removed
	*/
	const _isMalformedElement = function _isMalformedElement(currentNode, tagName) {
		const isVoid = Boolean(VOID_ELEMENTS[tagName]);
		const literal = Boolean(LITERAL_TEXT_ELEMENTS[tagName]);
		if (!isVoid && !literal && !ESCAPABLE_TEXT_ELEMENTS[tagName]) return false;
		if (_readNamespaceURI(currentNode) !== HTML_NAMESPACE) return false;
		if (isVoid) return currentNode.hasChildNodes();
		if (_isNode(currentNode.firstElementChild)) return true;
		return literal && typeof currentNode.textContent === "string" && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent);
	};
	/**
	* Structural-threat checks that condemn a node regardless of the
	* allowlists: mXSS via namespace confusion, risky CSS construction,
	* processing instructions, markup-bearing comments. Pure predicate;
	* the caller removes. Check order is load-bearing.
	*
	* @param currentNode the node to inspect
	* @param tagName the node's transformCaseFunc'd tag name
	* @param nodeType the node's type, read through the cached getter
	* @param root the current walk root
	* @return true if the node must be removed
	*/
	const _isUnsafeNode = function _isUnsafeNode(currentNode, tagName, nodeType, root) {
		if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && !(tagName === "body" && getParentNode(currentNode) === root) && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
		if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && _isMalformedElement(currentNode, tagName)) return true;
		if (nodeType === NODE_TYPE.processingInstruction) return true;
		if (SAFE_FOR_XML && nodeType === NODE_TYPE.comment && regExpTest(COMMENT_UNSAFE, currentNode.data)) return true;
		return false;
	};
	/**
	* Evaluate a CUSTOM_ELEMENT_HANDLING check (a RegExp or a predicate
	* function, per the validation in _parseConfig) against a name.
	* Additional arguments are forwarded to predicate functions - the
	* attributeNameCheck predicate receives the tag name as its second
	* argument. A null/absent check never matches.
	*
	* @param check the configured tagNameCheck / attributeNameCheck value
	* @param name the name to test
	* @param args extra arguments forwarded to a predicate function
	* @return true if the check matches the name
	*/
	const _matchesNameCheck = function _matchesNameCheck(check, name) {
		if (check instanceof RegExp) return regExpTest(check, name);
		if (check instanceof Function) {
			for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
			return Boolean(check(name, ...args));
		}
		return false;
	};
	/**
	* Handles a node whose tag is forbidden or not allowlisted: hoists its
	* content per KEEP_CONTENT and removes it. The one exception is a custom
	* element allowed via CUSTOM_ELEMENT_HANDLING, which is kept.
	*
	* @param currentNode the disallowed node
	* @param tagName the node's transformCaseFunc'd tag name
	* @return true if the node was removed, false if kept
	*/
	const _sanitizeDisallowedNode = function _sanitizeDisallowedNode(currentNode, tagName, root) {
		if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
		if (KEEP_CONTENT && !FORBID_CONTENTS[tagName] && !FORBID_CONTENTS[stringToLowerCase(tagName)]) {
			const parentNode = getParentNode(currentNode);
			const childNodes = getChildNodes(currentNode);
			if (childNodes && parentNode && currentNode !== root) {
				const childCount = childNodes.length;
				for (let i = childCount - 1; i >= 0; --i) parentNode.insertBefore(childNodes[i], getNextSibling(currentNode));
			}
		}
		_forceRemove(currentNode);
		return true;
	};
	/**
	* Forks an allowlist off its shared binding (the instance default or the
	* setConfig() capture) before a hook sees it, so a hook's widening stays
	* within the call. A set that is already call-local is returned as is.
	*
	* @param hookList the uponSanitize* hook array for this event
	* @param set the current ALLOWED_TAGS / ALLOWED_ATTR binding
	* @param defaultSet the per-instance DEFAULT_ALLOWED_* constant
	* @param setConfigSet the captured setConfig() binding, or null
	* @return a call-local clone if a hook is present and set is still shared,
	*   else set unchanged
	*/
	const _forkSharedAllowlist = function _forkSharedAllowlist(hookList, set, defaultSet, setConfigSet) {
		if (hookList.length === 0) return set;
		return set === defaultSet || set === setConfigSet ? cloneSet(set) : set;
	};
	/**
	* A hook may have detached the node it was called for. If so, treat it as
	* removed and stop processing it; the walk root is exempt. On the IN_PLACE
	* path the detached subtree is neutralized right away.
	*
	* @param currentNode the node a hook may have detached
	* @param root the current walk root
	* @return true if the node was detached
	*/
	const _handleHookDetachedNode = function _handleHookDetachedNode(currentNode, root) {
		if (currentNode === root || getParentNode(currentNode) !== null) return false;
		if (IN_PLACE) _neutralizeSubtree(currentNode);
		_unmarkVisited(currentNode);
		return true;
	};
	/**
	* _sanitizeElements
	*
	* @protect nodeName
	* @protect textContent
	* @protect removeChild
	* @param currentNode to check for permission to exist
	* @return true if node was killed, false if left alive
	*/
	const _sanitizeElements = function _sanitizeElements(currentNode, root) {
		_markVisited(currentNode);
		_executeHooks(hooks.beforeSanitizeElements, currentNode, null);
		if (_handleHookDetachedNode(currentNode, root)) return true;
		if (_isClobbered(currentNode)) {
			_forceRemove(currentNode);
			return true;
		}
		const tagName = transformCaseFunc(_readNodeName(currentNode));
		const nodeType = _readNodeType(currentNode);
		ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
		_executeHooks(hooks.uponSanitizeElement, currentNode, {
			tagName,
			allowedTags: ALLOWED_TAGS
		});
		if (_handleHookDetachedNode(currentNode, root)) return true;
		if (_isUnsafeNode(currentNode, tagName, nodeType, root)) {
			_forceRemove(currentNode);
			return true;
		}
		if ((FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) && _sanitizeDisallowedNode(currentNode, tagName, root)) return true;
		if (nodeType === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
			_forceRemove(currentNode);
			return true;
		}
		if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
			_forceRemove(currentNode);
			return true;
		}
		if (SAFE_FOR_TEMPLATES && nodeType === NODE_TYPE.text) {
			const text = currentNode.textContent;
			const content = _stripTemplateExpressions(text);
			if (text !== content) {
				arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
				currentNode.textContent = content;
			}
		}
		_executeHooks(hooks.afterSanitizeElements, currentNode, null);
		return _handleHookDetachedNode(currentNode, root);
	};
	/**
	* _isValidAttribute
	*
	* @param lcTag Lowercase tag name of containing element.
	* @param lcName Lowercase attribute name.
	* @param value Attribute value.
	* @return Returns true if `value` is valid, otherwise false.
	*/
	const _isValidAttribute = function _isValidAttribute(lcTag, lcName, value) {
		if (FORBID_ATTR[lcName]) return false;
		if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
		if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value in document || value in formElement)) return false;
		const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
		if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
		if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
		if (!nameIsPermitted) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value);
		if (URI_SAFE_ATTRIBUTES[lcName]) return true;
		const compactValue = stringReplace(value, ATTR_WHITESPACE$1, "");
		if (regExpTest(IS_ALLOWED_URI$1, compactValue)) return true;
		if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
		if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, compactValue)) return true;
		return !value;
	};
	const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
		"annotation-xml",
		"color-profile",
		"font-face",
		"font-face-format",
		"font-face-name",
		"font-face-src",
		"font-face-uri",
		"missing-glyph"
	]);
	/**
	* _isBasicCustomElement
	* checks if at least one dash is included in tagName, and it's not the first char
	* for more sophisticated checking see https://github.com/sindresorhus/validate-element-name
	*
	* @param tagName name of the tag of the node to sanitize
	* @returns Returns true if the tag name meets the basic criteria for a custom element, otherwise false.
	*/
	const _isBasicCustomElement = function _isBasicCustomElement(tagName) {
		return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
	};
	/**
	* Wrap an attribute value in the matching Trusted Types object when
	* the active policy requires it. Namespaced attributes pass through
	* unchanged (no TT support yet, see
	* https://bugs.chromium.org/p/chromium/issues/detail?id=1305293).
	*
	* @param lcTag lowercase tag name of the containing element
	* @param lcName lowercase attribute name
	* @param namespaceURI the attribute's namespace, if any
	* @param value the attribute value to wrap
	* @return the value, wrapped when Trusted Types demand it
	*/
	const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value) {
		if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
			case "TrustedHTML": return _createTrustedHTML(value);
			case "TrustedScriptURL": return _createTrustedScriptURL(value);
		}
		return value;
	};
	/**
	* Writes a changed attribute value back. If the new value clobbers, the
	* element is removed; if the write fails, the attribute is.
	*
	* @param currentNode the element carrying the attribute
	* @param name the attribute name as present on the element
	* @param namespaceURI the attribute's namespace, if any
	* @param value the new attribute value
	* @return true if the value was written without introducing clobbering
	*/
	const _setAttributeValue = function _setAttributeValue(currentNode, name, namespaceURI, value) {
		try {
			if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value);
			else currentNode.setAttribute(name, value);
			if (_isClobbered(currentNode)) {
				_forceRemove(currentNode);
				return false;
			}
			return true;
		} catch (_) {
			_removeAttribute(name, currentNode);
			return false;
		}
	};
	/**
	* Value checks that apply before a hook can force-keep an attribute. Also
	* used by isValidAttribute(), so it never approves a value that sanitize()
	* would strip.
	*
	* @param name the attribute name as found on the node (case preserved)
	* @param value the attribute value
	* @returns true if the attribute must be removed because of its value
	*/
	const _isUnsafeAttributeValue = function _isUnsafeAttributeValue(name, value) {
		if (SAFE_FOR_XML && regExpTest(ATTR_VALUE_BREAKOUT, value)) return true;
		return stringToLowerCase(name) === "attributename" && stringIndexOf(value, "href") !== -1;
	};
	/**
	* _sanitizeAttributes
	*
	* @protect attributes
	* @protect nodeName
	* @protect removeAttribute
	* @protect setAttribute
	*
	* @param currentNode to sanitize
	* @param root the current walk root
	*/
	const _sanitizeAttributes = function _sanitizeAttributes(currentNode, root) {
		_executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
		if (_handleHookDetachedNode(currentNode, root)) return;
		const attributes = _readAttributes(currentNode);
		if (!attributes || _isClobbered(currentNode)) return;
		ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
		const hookEvent = {
			attrName: "",
			attrValue: "",
			keepAttr: true,
			allowedAttributes: ALLOWED_ATTR,
			forceKeepAttr: void 0
		};
		let l = attributes.length;
		const lcTag = transformCaseFunc(_readNodeName(currentNode));
		while (l--) {
			const attr = attributes[l];
			if (!attr) continue;
			const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
			const lcName = transformCaseFunc(name);
			const initValue = attrValue;
			let value = name === "value" ? initValue : stringTrim(initValue);
			let recreatedNamedProp = false;
			hookEvent.attrName = lcName;
			hookEvent.attrValue = value;
			hookEvent.keepAttr = true;
			hookEvent.forceKeepAttr = void 0;
			_executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
			value = hookEvent.attrValue;
			if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
				_removeAttribute(name, currentNode, attr);
				value = SANITIZE_NAMED_PROPS_PREFIX + value;
				recreatedNamedProp = true;
			}
			if (_isUnsafeAttributeValue(name, value)) {
				_removeAttribute(name, currentNode, attr);
				continue;
			}
			if (hookEvent.forceKeepAttr) continue;
			if (!hookEvent.keepAttr) {
				_removeAttribute(name, currentNode, attr);
				continue;
			}
			if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
				_removeAttribute(name, currentNode, attr);
				continue;
			}
			if (SAFE_FOR_TEMPLATES) value = _stripTemplateExpressions(value);
			if (!_isValidAttribute(lcTag, lcName, value)) {
				_removeAttribute(name, currentNode, attr);
				continue;
			}
			value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
			if (value !== initValue) {
				if (_setAttributeValue(currentNode, name, namespaceURI, value) && recreatedNamedProp) arrayPop(DOMPurify.removed);
			}
		}
		_executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
		_handleHookDetachedNode(currentNode, root);
	};
	/**
	* Sanitizes one node: the node itself, its attributes and, for a
	* template, its content.
	*
	* @param node the node to sanitize
	* @param root the current walk root
	*/
	const _sanitizeNode = function _sanitizeNode(node, root) {
		_sanitizeElements(node, root);
		_sanitizeAttributes(node, root);
		if (_isDocumentFragment(node.content)) _sanitizeShadowDOM2(node.content);
	};
	/**
	* _sanitizeShadowDOM
	*
	* @param fragment to iterate over recursively
	*/
	const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
		let shadowNode = null;
		const shadowIterator = _createNodeIterator(fragment);
		_executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
		while (shadowNode = shadowIterator.nextNode()) {
			_executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
			_sanitizeNode(shadowNode, fragment);
			if (_readNodeType(shadowNode) === NODE_TYPE.element) {
				const innerSr = getShadowRoot(shadowNode);
				if (_isDocumentFragment(innerSr)) {
					_sanitizeAttachedShadowRoots(innerSr);
					_sanitizeShadowDOM2(innerSr);
				}
			}
		}
		if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(fragment);
		_executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
	};
	/**
	* Sanitizes every attached shadow root under `root`, since the node
	* iterator does not enter shadow trees. Needed for IN_PLACE input and for
	* DOM input whose clonable shadow roots were copied by importNode().
	*
	* @param root the subtree root to walk for attached shadow roots
	*/
	const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots(root) {
		const stack = [{
			node: root,
			shadow: null
		}];
		while (stack.length > 0) {
			const item = stack.pop();
			if (item.shadow) {
				_sanitizeShadowDOM2(item.shadow);
				continue;
			}
			const node = item.node;
			const isElement = _readNodeType(node) === NODE_TYPE.element;
			const childNodes = getChildNodes(node);
			if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push({
				node: childNodes[i],
				shadow: null
			});
			if (isElement) {
				const rootName = getNodeName ? getNodeName(node) : null;
				if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
					const content = node.content;
					if (_isDocumentFragment(content)) stack.push({
						node: content,
						shadow: null
					});
				}
			}
			if (isElement) {
				const sr = getShadowRoot(node);
				if (_isDocumentFragment(sr)) stack.push({
					node: null,
					shadow: sr
				}, {
					node: sr,
					shadow: null
				});
			}
		}
	};
	const _sanitize = function _sanitize(dirty) {
		let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
		let body = null;
		let importedNode = null;
		let currentNode = null;
		let returnNode = null;
		IS_EMPTY_INPUT = !dirty;
		if (IS_EMPTY_INPUT) dirty = "<!-->";
		if (typeof dirty !== "string" && !_isNode(dirty)) {
			dirty = stringifyValue(dirty);
			if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
		}
		if (!DOMPurify.isSupported) return dirty;
		if (SET_CONFIG) {
			ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
			ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
		} else _parseConfig(cfg);
		ACTIVE_CONFIG = CONFIG;
		DOMPurify.removed = [];
		const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
		let inPlaceNodes = [];
		const outerVisited = IN_PLACE_VISITED;
		const outerReturns = IN_PLACE_RETURNS;
		if (inPlace) {
			_neutralizePatchLinkage(dirty);
			inPlaceNodes = _collectLiveNodes(dirty);
			const nn = _readNodeName(dirty);
			if (typeof nn === "string") {
				const tagName = transformCaseFunc(nn);
				if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
					_failClosed(dirty, inPlaceNodes);
					throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
				}
			}
			if (_isClobbered(dirty)) {
				_failClosed(dirty, inPlaceNodes);
				throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
			}
			IN_PLACE_VISITED = setCreate();
			IN_PLACE_RETURNS = mapCreate();
		} else if (_isNode(dirty)) {
			body = _initDocument("<!---->");
			const scratchDocument = body.ownerDocument;
			importedNode = scratchDocument.importNode(dirty, true);
			const isHtmlElement = importedNode.nodeType === NODE_TYPE.element && _readNamespaceURI(importedNode) === HTML_NAMESPACE;
			if (isHtmlElement && scratchDocument.body && importedNode.nodeName === "BODY") {
				scratchDocument.documentElement.replaceChild(importedNode, scratchDocument.body);
				body = importedNode;
			} else if (isHtmlElement && importedNode.nodeName === "HTML") {
				scratchDocument.replaceChild(importedNode, scratchDocument.documentElement);
				body = importedNode;
			} else body.appendChild(importedNode);
			_sanitizeAttachedShadowRoots(body);
		} else {
			if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return _signOutput(dirty);
			body = _initDocument(dirty);
			if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
		}
		if (body && FORCE_BODY) _forceRemove(body.firstChild);
		const walkRoot = inPlace ? dirty : body;
		let mirrorObserver = null;
		try {
			if (inPlace) {
				mirrorObserver = _observeMirrorTargets(inPlaceNodes);
				_sanitizeAttachedShadowRoots(dirty);
			}
			const nodeIterator = _createNodeIterator(walkRoot);
			while (currentNode = nodeIterator.nextNode()) _sanitizeNode(currentNode, walkRoot);
			if (inPlace) _sanitizeUnvisitedNodes(dirty, inPlaceNodes);
		} catch (error) {
			if (inPlace) _failClosed(dirty, inPlaceNodes);
			throw error;
		} finally {
			if (mirrorObserver) _neutralizeMirrorCopies(mirrorObserver);
			IN_PLACE_VISITED = outerVisited;
			IN_PLACE_RETURNS = outerReturns;
		}
		if (inPlace) {
			if (_neutralizeDiscarded(dirty, inPlaceNodes)) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
			if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
			return dirty;
		}
		if (RETURN_DOM) {
			if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
			if (RETURN_DOM_FRAGMENT) {
				returnNode = createDocumentFragment.call(body.ownerDocument);
				while (body.firstChild) returnNode.appendChild(body.firstChild);
			} else returnNode = body;
			if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
			return returnNode;
		}
		if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(body);
		let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
		if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
		return _signOutput(serializedHTML);
	};
	DOMPurify.sanitize = function(dirty) {
		let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
		const outerConfig = ACTIVE_CONFIG;
		const outerTags = ALLOWED_TAGS;
		const outerAttr = ALLOWED_ATTR;
		const outerRemoved = DOMPurify.removed;
		ACTIVE_CONFIG = null;
		try {
			return _sanitize(dirty, cfg);
		} finally {
			ACTIVE_CONFIG = outerConfig;
			if (outerConfig) {
				if (!SET_CONFIG) _parseConfig(outerConfig);
				ALLOWED_TAGS = outerTags;
				ALLOWED_ATTR = outerAttr;
				DOMPurify.removed = outerRemoved;
			}
		}
	};
	DOMPurify.setConfig = function() {
		let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		_parseConfig(cfg);
		SET_CONFIG = true;
		SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
		SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
	};
	DOMPurify.clearConfig = function() {
		CONFIG = null;
		SET_CONFIG = false;
		SET_CONFIG_ALLOWED_TAGS = null;
		SET_CONFIG_ALLOWED_ATTR = null;
		trustedTypesPolicy = defaultTrustedTypesPolicy;
		emptyHTML = "";
	};
	DOMPurify.isValidAttribute = function(tag, attr, value) {
		if (!CONFIG) _parseConfig({});
		const lcTag = transformCaseFunc(tag);
		const lcName = transformCaseFunc(attr);
		if (typeof value === "string" && (_isUnsafeAttributeValue(attr, value) || !ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value))) return false;
		return _isValidAttribute(lcTag, lcName, value);
	};
	DOMPurify.addHook = function(entryPoint, hookFunction) {
		if (typeof hookFunction !== "function") return;
		if (!objectHasOwnProperty(hooks, entryPoint)) return;
		arrayPush(hooks[entryPoint], hookFunction);
	};
	DOMPurify.removeHook = function(entryPoint, hookFunction) {
		if (!objectHasOwnProperty(hooks, entryPoint)) return;
		if (hookFunction !== void 0) {
			const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
			return index === -1 ? void 0 : arraySplice(hooks[entryPoint], index, 1)[0];
		}
		return arrayPop(hooks[entryPoint]);
	};
	DOMPurify.removeHooks = function(entryPoint) {
		if (!objectHasOwnProperty(hooks, entryPoint)) return;
		hooks[entryPoint] = [];
	};
	DOMPurify.removeAllHooks = function() {
		hooks = _createHooksMap();
	};
	return DOMPurify;
}
var purify_default = createDOMPurify();/** @typedef {import('highlight.js').CallbackResponse} CallbackResponse */

var core;
var hasRequiredCore;

function requireCore () {
	if (hasRequiredCore) return core;
	hasRequiredCore = 1;
	/** @typedef {import('highlight.js').CompiledMode} CompiledMode */
	/** @implements CallbackResponse */

	class Response {
	  /**
	   * @param {CompiledMode} mode
	   */
	  constructor(mode) {
	    // eslint-disable-next-line no-undefined
	    if (mode.data === undefined) mode.data = {};

	    this.data = mode.data;
	    this.isMatchIgnored = false;
	  }

	  ignoreMatch() {
	    this.isMatchIgnored = true;
	  }
	}

	/**
	 * @param {string} value
	 * @returns {string}
	 */
	function escapeHTML(value) {
	  return value
	    .replace(/&/g, '&amp;')
	    .replace(/</g, '&lt;')
	    .replace(/>/g, '&gt;')
	    .replace(/"/g, '&quot;')
	    .replace(/'/g, '&#x27;');
	}

	/**
	 * performs a shallow merge of multiple objects into one
	 *
	 * @template T
	 * @param {T} original
	 * @param {Record<string,any>[]} objects
	 * @returns {T} a single new object
	 */
	function inherit$1(original, ...objects) {
	  /** @type Record<string,any> */
	  const result = Object.create(null);

	  for (const key in original) {
	    result[key] = original[key];
	  }
	  objects.forEach(function(obj) {
	    for (const key in obj) {
	      result[key] = obj[key];
	    }
	  });
	  return /** @type {T} */ (result);
	}

	/**
	 * @template T
	 * @param {T} obj
	 * @returns {T}
	 */
	function deepFreeze(obj) {
	  if (obj === null || typeof obj !== "object" || Object.isFrozen(obj)) {
	    return obj;
	  }
	  Object.freeze(obj);
	  for (const name of Object.getOwnPropertyNames(obj)) {
	    // @ts-ignore
	    deepFreeze(obj[name]);
	  }
	  return obj;
	}

	/**
	 * @typedef {object} Renderer
	 * @property {(text: string) => void} addText
	 * @property {(node: Node) => void} openNode
	 * @property {(node: Node) => void} closeNode
	 * @property {() => string} value
	 */

	/** @typedef {{scope?: string, language?: string, sublanguage?: boolean}} Node */
	/** @typedef {{walk: (r: Renderer) => void}} Tree */
	/** */

	const SPAN_CLOSE = '</span>';

	/**
	 * Determines if a node needs to be wrapped in <span>
	 *
	 * @param {Node} node */
	const emitsWrappingTags = (node) => {
	  // rarely we can have a sublanguage where language is undefined
	  // TODO: track down why
	  return !!node.scope;
	};

	/**
	 *
	 * @param {string} name
	 * @param {{prefix:string}} options
	 */
	const scopeToCSSClass = (name, { prefix }) => {
	  // sub-language
	  if (name.startsWith("language:")) {
	    return name.replace("language:", "language-");
	  }
	  // tiered scope: comment.line
	  if (name.includes(".")) {
	    const pieces = name.split(".");
	    return [
	      `${prefix}${pieces.shift()}`,
	      ...(pieces.map((x, i) => `${x}${"_".repeat(i + 1)}`))
	    ].join(" ");
	  }
	  // simple scope
	  return `${prefix}${name}`;
	};

	/** @type {Renderer} */
	class HTMLRenderer {
	  /**
	   * Creates a new HTMLRenderer
	   *
	   * @param {Tree} parseTree - the parse tree (must support `walk` API)
	   * @param {{classPrefix: string}} options
	   */
	  constructor(parseTree, options) {
	    this.buffer = "";
	    this.classPrefix = options.classPrefix;
	    parseTree.walk(this);
	  }

	  /**
	   * Adds texts to the output stream
	   *
	   * @param {string} text */
	  addText(text) {
	    this.buffer += escapeHTML(text);
	  }

	  /**
	   * Adds a node open to the output stream (if needed)
	   *
	   * @param {Node} node */
	  openNode(node) {
	    if (!emitsWrappingTags(node)) return;

	    const className = scopeToCSSClass(node.scope,
	      { prefix: this.classPrefix });
	    this.span(className);
	  }

	  /**
	   * Adds a node close to the output stream (if needed)
	   *
	   * @param {Node} node */
	  closeNode(node) {
	    if (!emitsWrappingTags(node)) return;

	    this.buffer += SPAN_CLOSE;
	  }

	  /**
	   * returns the accumulated buffer
	  */
	  value() {
	    return this.buffer;
	  }

	  // helpers

	  /**
	   * Builds a span element
	   *
	   * @param {string} className */
	  span(className) {
	    this.buffer += `<span class="${className}">`;
	  }
	}

	/** @typedef {{scope?: string, language?: string, children: Node[]} | string} Node */
	/** @typedef {{scope?: string, language?: string, children: Node[]} } DataNode */
	/** @typedef {import('highlight.js').Emitter} Emitter */
	/**  */

	/** @returns {DataNode} */
	const newNode = (opts = {}) => {
	  /** @type DataNode */
	  const result = { children: [] };
	  Object.assign(result, opts);
	  return result;
	};

	class TokenTree {
	  constructor() {
	    /** @type DataNode */
	    this.rootNode = newNode();
	    this.stack = [this.rootNode];
	  }

	  get top() {
	    return this.stack[this.stack.length - 1];
	  }

	  get root() { return this.rootNode; }

	  /** @param {Node} node */
	  add(node) {
	    this.top.children.push(node);
	  }

	  /** @param {string} scope */
	  openNode(scope) {
	    /** @type Node */
	    const node = newNode({ scope });
	    this.add(node);
	    this.stack.push(node);
	  }

	  closeNode() {
	    if (this.stack.length > 1) {
	      return this.stack.pop();
	    }
	    // eslint-disable-next-line no-undefined
	    return undefined;
	  }

	  closeAllNodes() {
	    while (this.closeNode());
	  }

	  toJSON() {
	    return JSON.stringify(this.rootNode, null, 4);
	  }

	  /**
	   * @typedef { import("./html_renderer").Renderer } Renderer
	   * @param {Renderer} builder
	   */
	  walk(builder) {
	    // this does not
	    return this.constructor._walk(builder, this.rootNode);
	    // this works
	    // return TokenTree._walk(builder, this.rootNode);
	  }

	  /**
	   * @param {Renderer} builder
	   * @param {Node} node
	   */
	  static _walk(builder, node) {
	    if (typeof node === "string") {
	      builder.addText(node);
	    } else if (node.children) {
	      builder.openNode(node);
	      node.children.forEach((child) => this._walk(builder, child));
	      builder.closeNode(node);
	    }
	    return builder;
	  }

	  /**
	   * @param {Node} node
	   */
	  static _collapse(node) {
	    if (typeof node === "string") return;
	    if (!node.children) return;

	    if (node.children.every(el => typeof el === "string")) {
	      // node.text = node.children.join("");
	      // delete node.children;
	      node.children = [node.children.join("")];
	    } else {
	      node.children.forEach((child) => {
	        TokenTree._collapse(child);
	      });
	    }
	  }
	}

	/**
	  Currently this is all private API, but this is the minimal API necessary
	  that an Emitter must implement to fully support the parser.

	  Minimal interface:

	  - addText(text)
	  - __addSublanguage(emitter, subLanguageName)
	  - startScope(scope)
	  - endScope()
	  - finalize()
	  - toHTML()

	*/

	/**
	 * @implements {Emitter}
	 */
	class TokenTreeEmitter extends TokenTree {
	  /**
	   * @param {*} options
	   */
	  constructor(options) {
	    super();
	    this.options = options;
	  }

	  /**
	   * @param {string} text
	   */
	  addText(text) {
	    if (text === "") { return; }

	    this.add(text);
	  }

	  /** @param {string} scope */
	  startScope(scope) {
	    this.openNode(scope);
	  }

	  endScope() {
	    this.closeNode();
	  }

	  /**
	   * @param {Emitter & {root: DataNode}} emitter
	   * @param {string} name
	   */
	  __addSublanguage(emitter, name) {
	    /** @type DataNode */
	    const node = emitter.root;
	    if (name) node.scope = `language:${name}`;

	    this.add(node);
	  }

	  toHTML() {
	    const renderer = new HTMLRenderer(this, this.options);
	    return renderer.value();
	  }

	  finalize() {
	    this.closeAllNodes();
	    return true;
	  }
	}

	/**
	 * @param {string} value
	 * @returns {RegExp}
	 * */

	/**
	 * @param {RegExp | string } re
	 * @returns {string}
	 */
	function source(re) {
	  if (!re) return null;
	  if (typeof re === "string") return re;

	  return re.source;
	}

	/**
	 * @param {RegExp | string } re
	 * @returns {string}
	 */
	function lookahead(re) {
	  return concat('(?=', re, ')');
	}

	/**
	 * @param {RegExp | string } re
	 * @returns {string}
	 */
	function anyNumberOfTimes(re) {
	  return concat('(?:', re, ')*');
	}

	/**
	 * @param {RegExp | string } re
	 * @returns {string}
	 */
	function optional(re) {
	  return concat('(?:', re, ')?');
	}

	/**
	 * @param {...(RegExp | string) } args
	 * @returns {string}
	 */
	function concat(...args) {
	  const joined = args.map((x) => source(x)).join("");
	  return joined;
	}

	/**
	 * @param { Array<string | RegExp | Object> } args
	 * @returns {object}
	 */
	function stripOptionsFromArgs(args) {
	  const opts = args[args.length - 1];

	  if (typeof opts === 'object' && opts.constructor === Object) {
	    args.splice(args.length - 1, 1);
	    return opts;
	  } else {
	    return {};
	  }
	}

	/** @typedef { {capture?: boolean} } RegexEitherOptions */

	/**
	 * Any of the passed expresssions may match
	 *
	 * Creates a huge this | this | that | that match
	 * @param {(RegExp | string)[] | [...(RegExp | string)[], RegexEitherOptions]} args
	 * @returns {string}
	 */
	function either(...args) {
	  /** @type { object & {capture?: boolean} }  */
	  const opts = stripOptionsFromArgs(args);
	  const joined = '('
	    + (opts.capture ? "" : "?:")
	    + args.map((x) => source(x)).join("|") + ")";
	  return joined;
	}

	/**
	 * @param {RegExp | string} re
	 * @returns {number}
	 */
	function countMatchGroups(re) {
	  return (new RegExp(re.toString() + '|')).exec('').length - 1;
	}

	/**
	 * Does lexeme start with a regular expression match at the beginning
	 * @param {RegExp} re
	 * @param {string} lexeme
	 */
	function startsWith(re, lexeme) {
	  const match = re && re.exec(lexeme);
	  return match && match.index === 0;
	}

	// BACKREF_RE matches an open parenthesis or backreference. To avoid an
	// incorrect parse, it also matches the constructs where the meaning of
	// parentheses, escapes, or capture counting changes.
	const BACKREF_RE = new RegExp(either(
	  /\[(?:[^\\\]]|\\.)*\]/, // a character class, inside which ( and \ lose their meaning
	  /\(\?<(?![=!])[^>]+>/, // a named capture group `(?<name>` (not a lookbehind `(?<=` / `(?<!`)
	  /\(\?'[^']+'/, // a named capture group `(?'name'`
	  /\(\??/, // an opening parenthesis, capturing or non-capturing / lookahead
	  /\\([1-9][0-9]*)/, // a backreference like `\1`
	  /\\./ // any other escape sequence
	));

	// **INTERNAL** Not intended for outside usage
	// join logically computes regexps.join(separator), but fixes the
	// backreferences so they continue to match.
	// it also places each individual regular expression into it's own
	// match group, keeping track of the sequencing of those match groups
	// is currently an exercise for the caller. :-)
	/**
	 * @param {(string | RegExp)[]} regexps
	 * @param {{joinWith: string}} opts
	 * @returns {string}
	 */
	function _rewriteBackreferences(regexps, { joinWith }) {
	  let numCaptures = 0;

	  return regexps.map((regex) => {
	    numCaptures += 1;
	    const offset = numCaptures;
	    let re = source(regex);
	    let out = '';

	    while (re.length > 0) {
	      const match = BACKREF_RE.exec(re);
	      if (!match) {
	        out += re;
	        break;
	      }
	      out += re.substring(0, match.index);
	      re = re.substring(match.index + match[0].length);
	      if (match[0][0] === '\\' && match[1]) {
	        // Adjust the backreference.
	        out += '\\' + String(Number(match[1]) + offset);
	      } else {
	        out += match[0];
	        if (match[0] === '(' || /^\(\?[<']/.test(match[0])) {
	          numCaptures++;
	        }
	      }
	    }
	    return out;
	  }).map(re => `(${re})`).join(joinWith);
	}

	/** @typedef {import('highlight.js').Mode} Mode */
	/** @typedef {import('highlight.js').ModeCallback} ModeCallback */

	// Common regexps
	const MATCH_NOTHING_RE = /\b\B/;
	const IDENT_RE = '[a-zA-Z]\\w*';
	const UNDERSCORE_IDENT_RE = '[a-zA-Z_]\\w*';
	const NUMBER_RE = '\\b\\d+(\\.\\d+)?';
	const C_NUMBER_RE = '(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)'; // 0x..., 0..., decimal, float
	const BINARY_NUMBER_RE = '\\b(0b[01]+)'; // 0b...
	const RE_STARTERS_RE = '!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~';

	/**
	* @param { Partial<Mode> & {binary?: string | RegExp} } opts
	*/
	const SHEBANG = (opts = {}) => {
	  const beginShebang = /^#![ ]*\//;
	  if (opts.binary) {
	    opts.begin = concat(
	      beginShebang,
	      /.*\b/,
	      opts.binary,
	      /\b.*/);
	  }
	  return inherit$1({
	    scope: 'meta',
	    begin: beginShebang,
	    end: /$/,
	    relevance: 0,
	    /** @type {ModeCallback} */
	    "on:begin": (m, resp) => {
	      if (m.index !== 0) resp.ignoreMatch();
	    }
	  }, opts);
	};

	// Common modes
	const BACKSLASH_ESCAPE = {
	  begin: '\\\\[\\s\\S]', relevance: 0
	};
	const APOS_STRING_MODE = {
	  scope: 'string',
	  begin: '\'',
	  end: '\'',
	  illegal: '\\n',
	  contains: [BACKSLASH_ESCAPE]
	};
	const QUOTE_STRING_MODE = {
	  scope: 'string',
	  begin: '"',
	  end: '"',
	  illegal: '\\n',
	  contains: [BACKSLASH_ESCAPE]
	};
	const PHRASAL_WORDS_MODE = {
	  begin: /\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/
	};
	/**
	 * Creates a comment mode
	 *
	 * @param {string | RegExp} begin
	 * @param {string | RegExp} end
	 * @param {Mode | {}} [modeOptions]
	 * @returns {Partial<Mode>}
	 */
	const COMMENT = function(begin, end, modeOptions = {}) {
	  const mode = inherit$1(
	    {
	      scope: 'comment',
	      begin,
	      end,
	      contains: []
	    },
	    modeOptions
	  );
	  mode.contains.push({
	    scope: 'doctag',
	    // hack to avoid the space from being included. the space is necessary to
	    // match here to prevent the plain text rule below from gobbling up doctags
	    begin: '[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)',
	    end: /(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,
	    excludeBegin: true,
	    relevance: 0
	  });
	  const ENGLISH_WORD = either(
	    // list of common 1 and 2 letter words in English
	    "I",
	    "a",
	    "is",
	    "so",
	    "us",
	    "to",
	    "at",
	    "if",
	    "in",
	    "it",
	    "on",
	    // note: this is not an exhaustive list of contractions, just popular ones
	    /[A-Za-z]+['](d|ve|re|ll|t|s|n)/, // contractions - can't we'd they're let's, etc
	    /[A-Za-z]+[-][a-z]+/, // `no-way`, etc.
	    /[A-Za-z][a-z]{2,}/ // allow capitalized words at beginning of sentences
	  );
	  // looking like plain text, more likely to be a comment
	  mode.contains.push(
	    {
	      // TODO: how to include ", (, ) without breaking grammars that use these for
	      // comment delimiters?
	      // begin: /[ ]+([()"]?([A-Za-z'-]{3,}|is|a|I|so|us|[tT][oO]|at|if|in|it|on)[.]?[()":]?([.][ ]|[ ]|\))){3}/
	      // ---

	      // this tries to find sequences of 3 english words in a row (without any
	      // "programming" type syntax) this gives us a strong signal that we've
	      // TRULY found a comment - vs perhaps scanning with the wrong language.
	      // It's possible to find something that LOOKS like the start of the
	      // comment - but then if there is no readable text - good chance it is a
	      // false match and not a comment.
	      //
	      // for a visual example please see:
	      // https://github.com/highlightjs/highlight.js/issues/2827

	      begin: concat(
	        /[ ]+/, // necessary to prevent us gobbling up doctags like /* @author Bob Mcgill */
	        '(',
	        ENGLISH_WORD,
	        /[.]?[:]?([.][ ]|[ ])/,
	        '){3}') // look for 3 words in a row
	    }
	  );
	  return mode;
	};
	const C_LINE_COMMENT_MODE = COMMENT('//', '$');
	const C_BLOCK_COMMENT_MODE = COMMENT('/\\*', '\\*/');
	const HASH_COMMENT_MODE = COMMENT('#', '$');
	const NUMBER_MODE = {
	  scope: 'number',
	  begin: NUMBER_RE,
	  relevance: 0
	};
	const C_NUMBER_MODE = {
	  scope: 'number',
	  begin: C_NUMBER_RE,
	  relevance: 0
	};
	const BINARY_NUMBER_MODE = {
	  scope: 'number',
	  begin: BINARY_NUMBER_RE,
	  relevance: 0
	};
	const REGEXP_MODE = {
	  scope: "regexp",
	  begin: /\/(?=[^/\n]*\/)/,
	  end: /\/[gimuy]*/,
	  contains: [
	    BACKSLASH_ESCAPE,
	    {
	      begin: /\[/,
	      end: /\]/,
	      relevance: 0,
	      contains: [BACKSLASH_ESCAPE]
	    }
	  ]
	};
	const TITLE_MODE = {
	  scope: 'title',
	  begin: IDENT_RE,
	  relevance: 0
	};
	const UNDERSCORE_TITLE_MODE = {
	  scope: 'title',
	  begin: UNDERSCORE_IDENT_RE,
	  relevance: 0
	};
	const METHOD_GUARD = {
	  // excludes method names from keyword processing
	  begin: '\\.\\s*' + UNDERSCORE_IDENT_RE,
	  relevance: 0
	};

	/**
	 * Adds end same as begin mechanics to a mode
	 *
	 * Your mode must include at least a single () match group as that first match
	 * group is what is used for comparison
	 * @param {Partial<Mode>} mode
	 */
	const END_SAME_AS_BEGIN = function(mode) {
	  return Object.assign(mode,
	    {
	      /** @type {ModeCallback} */
	      'on:begin': (m, resp) => { resp.data._beginMatch = m[1]; },
	      /** @type {ModeCallback} */
	      'on:end': (m, resp) => { if (resp.data._beginMatch !== m[1]) resp.ignoreMatch(); }
	    });
	};

	var MODES = /*#__PURE__*/Object.freeze({
	  __proto__: null,
	  APOS_STRING_MODE: APOS_STRING_MODE,
	  BACKSLASH_ESCAPE: BACKSLASH_ESCAPE,
	  BINARY_NUMBER_MODE: BINARY_NUMBER_MODE,
	  BINARY_NUMBER_RE: BINARY_NUMBER_RE,
	  COMMENT: COMMENT,
	  C_BLOCK_COMMENT_MODE: C_BLOCK_COMMENT_MODE,
	  C_LINE_COMMENT_MODE: C_LINE_COMMENT_MODE,
	  C_NUMBER_MODE: C_NUMBER_MODE,
	  C_NUMBER_RE: C_NUMBER_RE,
	  END_SAME_AS_BEGIN: END_SAME_AS_BEGIN,
	  HASH_COMMENT_MODE: HASH_COMMENT_MODE,
	  IDENT_RE: IDENT_RE,
	  MATCH_NOTHING_RE: MATCH_NOTHING_RE,
	  METHOD_GUARD: METHOD_GUARD,
	  NUMBER_MODE: NUMBER_MODE,
	  NUMBER_RE: NUMBER_RE,
	  PHRASAL_WORDS_MODE: PHRASAL_WORDS_MODE,
	  QUOTE_STRING_MODE: QUOTE_STRING_MODE,
	  REGEXP_MODE: REGEXP_MODE,
	  RE_STARTERS_RE: RE_STARTERS_RE,
	  SHEBANG: SHEBANG,
	  TITLE_MODE: TITLE_MODE,
	  UNDERSCORE_IDENT_RE: UNDERSCORE_IDENT_RE,
	  UNDERSCORE_TITLE_MODE: UNDERSCORE_TITLE_MODE
	});

	/**
	@typedef {import('highlight.js').CallbackResponse} CallbackResponse
	@typedef {import('highlight.js').CompilerExt} CompilerExt
	*/

	// Grammar extensions / plugins
	// See: https://github.com/highlightjs/highlight.js/issues/2833

	// Grammar extensions allow "syntactic sugar" to be added to the grammar modes
	// without requiring any underlying changes to the compiler internals.

	// `compileMatch` being the perfect small example of now allowing a grammar
	// author to write `match` when they desire to match a single expression rather
	// than being forced to use `begin`.  The extension then just moves `match` into
	// `begin` when it runs.  Ie, no features have been added, but we've just made
	// the experience of writing (and reading grammars) a little bit nicer.

	// ------

	// TODO: We need negative look-behind support to do this properly
	/**
	 * Skip a match if it has a preceding dot
	 *
	 * This is used for `beginKeywords` to prevent matching expressions such as
	 * `bob.keyword.do()`. The mode compiler automatically wires this up as a
	 * special _internal_ 'on:begin' callback for modes with `beginKeywords`
	 * @param {RegExpMatchArray} match
	 * @param {CallbackResponse} response
	 */
	function skipIfHasPrecedingDot(match, response) {
	  const before = match.input[match.index - 1];
	  if (before === ".") {
	    response.ignoreMatch();
	  }
	}

	/**
	 *
	 * @type {CompilerExt}
	 */
	function scopeClassName(mode, _parent) {
	  // eslint-disable-next-line no-undefined
	  if (mode.className !== undefined) {
	    mode.scope = mode.className;
	    delete mode.className;
	  }
	}

	/**
	 * `beginKeywords` syntactic sugar
	 * @type {CompilerExt}
	 */
	function beginKeywords(mode, parent) {
	  if (!parent) return;
	  if (!mode.beginKeywords) return;

	  // for languages with keywords that include non-word characters checking for
	  // a word boundary is not sufficient, so instead we check for a word boundary
	  // or whitespace - this does no harm in any case since our keyword engine
	  // doesn't allow spaces in keywords anyways and we still check for the boundary
	  // first
	  mode.begin = '\\b(' + mode.beginKeywords.split(' ').join('|') + ')(?!\\.)(?=\\b|\\s)';
	  mode.__beforeBegin = skipIfHasPrecedingDot;
	  mode.keywords = mode.keywords || mode.beginKeywords;
	  delete mode.beginKeywords;

	  // prevents double relevance, the keywords themselves provide
	  // relevance, the mode doesn't need to double it
	  // eslint-disable-next-line no-undefined
	  if (mode.relevance === undefined) mode.relevance = 0;
	}

	/**
	 * Allow `illegal` to contain an array of illegal values
	 * @type {CompilerExt}
	 */
	function compileIllegal(mode, _parent) {
	  if (!Array.isArray(mode.illegal)) return;

	  mode.illegal = either(...mode.illegal);
	}

	/**
	 * `match` to match a single expression for readability
	 * @type {CompilerExt}
	 */
	function compileMatch(mode, _parent) {
	  if (!mode.match) return;
	  if (mode.begin || mode.end) throw new Error("begin & end are not supported with match");

	  mode.begin = mode.match;
	  delete mode.match;
	}

	/**
	 * provides the default 1 relevance to all modes
	 * @type {CompilerExt}
	 */
	function compileRelevance(mode, _parent) {
	  // eslint-disable-next-line no-undefined
	  if (mode.relevance === undefined) mode.relevance = 1;
	}

	// allow beforeMatch to act as a "qualifier" for the match
	// the full match begin must be [beforeMatch][begin]
	const beforeMatchExt = (mode, parent) => {
	  if (!mode.beforeMatch) return;
	  // starts conflicts with endsParent which we need to make sure the child
	  // rule is not matched multiple times
	  if (mode.starts) throw new Error("beforeMatch cannot be used with starts");

	  const originalMode = Object.assign({}, mode);
	  Object.keys(mode).forEach((key) => { delete mode[key]; });

	  mode.keywords = originalMode.keywords;
	  mode.begin = concat(originalMode.beforeMatch, lookahead(originalMode.begin));
	  mode.starts = {
	    relevance: 0,
	    contains: [
	      Object.assign(originalMode, { endsParent: true })
	    ]
	  };
	  mode.relevance = 0;

	  delete originalMode.beforeMatch;
	};

	// keywords that should have no default relevance value
	const COMMON_KEYWORDS = [
	  'of',
	  'and',
	  'for',
	  'in',
	  'not',
	  'or',
	  'if',
	  'then',
	  'parent', // common variable name
	  'list', // common variable name
	  'value' // common variable name
	];

	const DEFAULT_KEYWORD_SCOPE = "keyword";

	/**
	 * Given raw keywords from a language definition, compile them.
	 *
	 * @param {string | Record<string,string|string[]> | Array<string>} rawKeywords
	 * @param {boolean} caseInsensitive
	 */
	function compileKeywords(rawKeywords, caseInsensitive, scopeName = DEFAULT_KEYWORD_SCOPE) {
	  /** @type {import("highlight.js/private").KeywordDict} */
	  const compiledKeywords = Object.create(null);

	  // input can be a string of keywords, an array of keywords, or a object with
	  // named keys representing scopeName (which can then point to a string or array)
	  if (typeof rawKeywords === 'string') {
	    compileList(scopeName, rawKeywords.split(" "));
	  } else if (Array.isArray(rawKeywords)) {
	    compileList(scopeName, rawKeywords);
	  } else {
	    Object.keys(rawKeywords).forEach(function(scopeName) {
	      // collapse all our objects back into the parent object
	      Object.assign(
	        compiledKeywords,
	        compileKeywords(rawKeywords[scopeName], caseInsensitive, scopeName)
	      );
	    });
	  }
	  return compiledKeywords;

	  // ---

	  /**
	   * Compiles an individual list of keywords
	   *
	   * Ex: "for if when while|5"
	   *
	   * @param {string} scopeName
	   * @param {Array<string>} keywordList
	   */
	  function compileList(scopeName, keywordList) {
	    if (caseInsensitive) {
	      keywordList = keywordList.map(x => x.toLowerCase());
	    }
	    keywordList.forEach(function(keyword) {
	      const pair = keyword.split('|');
	      compiledKeywords[pair[0]] = [scopeName, scoreForKeyword(pair[0], pair[1])];
	    });
	  }
	}

	/**
	 * Returns the proper score for a given keyword
	 *
	 * Also takes into account comment keywords, which will be scored 0 UNLESS
	 * another score has been manually assigned.
	 * @param {string} keyword
	 * @param {string} [providedScore]
	 */
	function scoreForKeyword(keyword, providedScore) {
	  // manual scores always win over common keywords
	  // so you can force a score of 1 if you really insist
	  if (providedScore) {
	    return Number(providedScore);
	  }

	  return commonKeyword(keyword) ? 0 : 1;
	}

	/**
	 * Determines if a given keyword is common or not
	 *
	 * @param {string} keyword */
	function commonKeyword(keyword) {
	  return COMMON_KEYWORDS.includes(keyword.toLowerCase());
	}

	/*

	For the reasoning behind this please see:
	https://github.com/highlightjs/highlight.js/issues/2880#issuecomment-747275419

	*/

	/**
	 * @type {Record<string, boolean>}
	 */
	const seenDeprecations = {};

	/**
	 * @param {string} message
	 */
	const error = (message) => {
	  console.error(message);
	};

	/**
	 * @param {string} message
	 * @param {any} args
	 */
	const warn = (message, ...args) => {
	  console.log(`WARN: ${message}`, ...args);
	};

	/**
	 * @param {string} version
	 * @param {string} message
	 */
	const deprecated = (version, message) => {
	  if (seenDeprecations[`${version}/${message}`]) return;

	  console.log(`Deprecated as of ${version}. ${message}`);
	  seenDeprecations[`${version}/${message}`] = true;
	};

	/* eslint-disable no-throw-literal */

	/**
	@typedef {import('highlight.js').CompiledMode} CompiledMode
	*/

	const MultiClassError = new Error();

	/**
	 * Renumbers labeled scope names to account for additional inner match
	 * groups that otherwise would break everything.
	 *
	 * Lets say we 3 match scopes:
	 *
	 *   { 1 => ..., 2 => ..., 3 => ... }
	 *
	 * So what we need is a clean match like this:
	 *
	 *   (a)(b)(c) => [ "a", "b", "c" ]
	 *
	 * But this falls apart with inner match groups:
	 *
	 * (a)(((b)))(c) => ["a", "b", "b", "b", "c" ]
	 *
	 * Our scopes are now "out of alignment" and we're repeating `b` 3 times.
	 * What needs to happen is the numbers are remapped:
	 *
	 *   { 1 => ..., 2 => ..., 5 => ... }
	 *
	 * We also need to know that the ONLY groups that should be output
	 * are 1, 2, and 5.  This function handles this behavior.
	 *
	 * @param {CompiledMode} mode
	 * @param {Array<RegExp | string>} regexes
	 * @param {{key: "beginScope"|"endScope"}} opts
	 */
	function remapScopeNames(mode, regexes, { key }) {
	  let offset = 0;
	  const scopeNames = mode[key];
	  /** @type Record<number,boolean> */
	  const emit = {};
	  /** @type Record<number,string> */
	  const positions = {};

	  for (let i = 1; i <= regexes.length; i++) {
	    positions[i + offset] = scopeNames[i];
	    emit[i + offset] = true;
	    offset += countMatchGroups(regexes[i - 1]);
	  }
	  // we use _emit to keep track of which match groups are "top-level" to avoid double
	  // output from inside match groups
	  mode[key] = positions;
	  mode[key]._emit = emit;
	  mode[key]._multi = true;
	}

	/**
	 * @param {CompiledMode} mode
	 */
	function beginMultiClass(mode) {
	  if (!Array.isArray(mode.begin)) return;

	  if (mode.skip || mode.excludeBegin || mode.returnBegin) {
	    error("skip, excludeBegin, returnBegin not compatible with beginScope: {}");
	    throw MultiClassError;
	  }

	  if (typeof mode.beginScope !== "object" || mode.beginScope === null) {
	    error("beginScope must be object");
	    throw MultiClassError;
	  }

	  remapScopeNames(mode, mode.begin, { key: "beginScope" });
	  mode.begin = _rewriteBackreferences(mode.begin, { joinWith: "" });
	}

	/**
	 * @param {CompiledMode} mode
	 */
	function endMultiClass(mode) {
	  if (!Array.isArray(mode.end)) return;

	  if (mode.skip || mode.excludeEnd || mode.returnEnd) {
	    error("skip, excludeEnd, returnEnd not compatible with endScope: {}");
	    throw MultiClassError;
	  }

	  if (typeof mode.endScope !== "object" || mode.endScope === null) {
	    error("endScope must be object");
	    throw MultiClassError;
	  }

	  remapScopeNames(mode, mode.end, { key: "endScope" });
	  mode.end = _rewriteBackreferences(mode.end, { joinWith: "" });
	}

	/**
	 * this exists only to allow `scope: {}` to be used beside `match:`
	 * Otherwise `beginScope` would necessary and that would look weird

	  {
	    match: [ /def/, /\w+/ ]
	    scope: { 1: "keyword" , 2: "title" }
	  }

	 * @param {CompiledMode} mode
	 */
	function scopeSugar(mode) {
	  if (mode.scope && typeof mode.scope === "object" && mode.scope !== null) {
	    mode.beginScope = mode.scope;
	    delete mode.scope;
	  }
	}

	/**
	 * @param {CompiledMode} mode
	 */
	function MultiClass(mode) {
	  scopeSugar(mode);

	  if (typeof mode.beginScope === "string") {
	    mode.beginScope = { _wrap: mode.beginScope };
	  }
	  if (typeof mode.endScope === "string") {
	    mode.endScope = { _wrap: mode.endScope };
	  }

	  beginMultiClass(mode);
	  endMultiClass(mode);
	}

	/**
	@typedef {import('highlight.js').Mode} Mode
	@typedef {import('highlight.js').CompiledMode} CompiledMode
	@typedef {import('highlight.js').Language} Language
	@typedef {import('highlight.js').HLJSPlugin} HLJSPlugin
	@typedef {import('highlight.js').CompiledLanguage} CompiledLanguage
	*/

	// compilation

	/**
	 * Compiles a language definition result
	 *
	 * Given the raw result of a language definition (Language), compiles this so
	 * that it is ready for highlighting code.
	 * @param {Language} language
	 * @returns {CompiledLanguage}
	 */
	function compileLanguage(language) {
	  /**
	   * Builds a regex with the case sensitivity of the current language
	   *
	   * @param {RegExp | string} value
	   * @param {boolean} [global]
	   */
	  function langRe(value, global) {
	    return new RegExp(
	      source(value),
	      'm'
	      + (language.case_insensitive ? 'i' : '')
	      + (language.unicodeRegex ? 'u' : '')
	      + (global ? 'g' : '')
	    );
	  }

	  /**
	    Stores multiple regular expressions and allows you to quickly search for
	    them all in a string simultaneously - returning the first match.  It does
	    this by creating a huge (a|b|c) regex - each individual item wrapped with ()
	    and joined by `|` - using match groups to track position.  When a match is
	    found checking which position in the array has content allows us to figure
	    out which of the original regexes / match groups triggered the match.

	    The match object itself (the result of `Regex.exec`) is returned but also
	    enhanced by merging in any meta-data that was registered with the regex.
	    This is how we keep track of which mode matched, and what type of rule
	    (`illegal`, `begin`, end, etc).
	  */
	  class MultiRegex {
	    constructor() {
	      this.matchIndexes = {};
	      // @ts-ignore
	      this.regexes = [];
	      this.matchAt = 1;
	      this.position = 0;
	    }

	    // @ts-ignore
	    addRule(re, opts) {
	      opts.position = this.position++;
	      // @ts-ignore
	      this.matchIndexes[this.matchAt] = opts;
	      this.regexes.push([opts, re]);
	      this.matchAt += countMatchGroups(re) + 1;
	    }

	    compile() {
	      if (this.regexes.length === 0) {
	        // avoids the need to check length every time exec is called
	        // @ts-ignore
	        this.exec = () => null;
	      }
	      const terminators = this.regexes.map(el => el[1]);
	      this.matcherRe = langRe(_rewriteBackreferences(terminators, { joinWith: '|' }), true);
	      this.lastIndex = 0;
	    }

	    /** @param {string} s */
	    exec(s) {
	      this.matcherRe.lastIndex = this.lastIndex;
	      const match = this.matcherRe.exec(s);
	      if (!match) { return null; }

	      // eslint-disable-next-line no-undefined
	      const i = match.findIndex((el, i) => i > 0 && el !== undefined);
	      // @ts-ignore
	      const matchData = this.matchIndexes[i];
	      // trim off any earlier non-relevant match groups (ie, the other regex
	      // match groups that make up the multi-matcher)
	      match.splice(0, i);

	      return Object.assign(match, matchData);
	    }
	  }

	  /*
	    Created to solve the key deficiently with MultiRegex - there is no way to
	    test for multiple matches at a single location.  Why would we need to do
	    that?  In the future a more dynamic engine will allow certain matches to be
	    ignored.  An example: if we matched say the 3rd regex in a large group but
	    decided to ignore it - we'd need to started testing again at the 4th
	    regex... but MultiRegex itself gives us no real way to do that.

	    So what this class creates MultiRegexs on the fly for whatever search
	    position they are needed.

	    NOTE: These additional MultiRegex objects are created dynamically.  For most
	    grammars most of the time we will never actually need anything more than the
	    first MultiRegex - so this shouldn't have too much overhead.

	    Say this is our search group, and we match regex3, but wish to ignore it.

	      regex1 | regex2 | regex3 | regex4 | regex5    ' ie, startAt = 0

	    What we need is a new MultiRegex that only includes the remaining
	    possibilities:

	      regex4 | regex5                               ' ie, startAt = 3

	    This class wraps all that complexity up in a simple API... `startAt` decides
	    where in the array of expressions to start doing the matching. It
	    auto-increments, so if a match is found at position 2, then startAt will be
	    set to 3.  If the end is reached startAt will return to 0.

	    MOST of the time the parser will be setting startAt manually to 0.
	  */
	  class ResumableMultiRegex {
	    constructor() {
	      // @ts-ignore
	      this.rules = [];
	      // @ts-ignore
	      this.multiRegexes = [];
	      this.count = 0;

	      this.lastIndex = 0;
	      this.regexIndex = 0;
	    }

	    // @ts-ignore
	    getMatcher(index) {
	      if (this.multiRegexes[index]) return this.multiRegexes[index];

	      const matcher = new MultiRegex();
	      this.rules.slice(index).forEach(([re, opts]) => matcher.addRule(re, opts));
	      matcher.compile();
	      this.multiRegexes[index] = matcher;
	      return matcher;
	    }

	    resumingScanAtSamePosition() {
	      return this.regexIndex !== 0;
	    }

	    considerAll() {
	      this.regexIndex = 0;
	    }

	    // @ts-ignore
	    addRule(re, opts) {
	      this.rules.push([re, opts]);
	      if (opts.type === "begin") this.count++;
	    }

	    /** @param {string} s */
	    exec(s) {
	      const m = this.getMatcher(this.regexIndex);
	      m.lastIndex = this.lastIndex;
	      let result = m.exec(s);

	      // The following is because we have no easy way to say "resume scanning at the
	      // existing position but also skip the current rule ONLY". What happens is
	      // all prior rules are also skipped which can result in matching the wrong
	      // thing. Example of matching "booger":

	      // our matcher is [string, "booger", number]
	      //
	      // ....booger....

	      // if "booger" is ignored then we'd really need a regex to scan from the
	      // SAME position for only: [string, number] but ignoring "booger" (if it
	      // was the first match), a simple resume would scan ahead who knows how
	      // far looking only for "number", ignoring potential string matches (or
	      // future "booger" matches that might be valid.)

	      // So what we do: We execute two matchers, one resuming at the same
	      // position, but the second full matcher starting at the position after:

	      //     /--- resume first regex match here (for [number])
	      //     |/---- full match here for [string, "booger", number]
	      //     vv
	      // ....booger....

	      // Which ever results in a match first is then used. So this 3-4 step
	      // process essentially allows us to say "match at this position, excluding
	      // a prior rule that was ignored".
	      //
	      // 1. Match "booger" first, ignore. Also proves that [string] does non match.
	      // 2. Resume matching for [number]
	      // 3. Match at index + 1 for [string, "booger", number]
	      // 4. If #2 and #3 result in matches, which came first?
	      if (this.resumingScanAtSamePosition()) {
	        if (result && result.index === this.lastIndex) ; else { // use the second matcher result
	          const m2 = this.getMatcher(0);
	          m2.lastIndex = this.lastIndex + 1;
	          result = m2.exec(s);
	        }
	      }

	      if (result) {
	        this.regexIndex += result.position + 1;
	        if (this.regexIndex === this.count) {
	          // wrap-around to considering all matches again
	          this.considerAll();
	        }
	      }

	      return result;
	    }
	  }

	  /**
	   * Given a mode, builds a huge ResumableMultiRegex that can be used to walk
	   * the content and find matches.
	   *
	   * @param {CompiledMode} mode
	   * @returns {ResumableMultiRegex}
	   */
	  function buildModeRegex(mode) {
	    const mm = new ResumableMultiRegex();

	    mode.contains.forEach(term => mm.addRule(term.begin, { rule: term, type: "begin" }));

	    if (mode.terminatorEnd) {
	      mm.addRule(mode.terminatorEnd, { type: "end" });
	    }
	    if (mode.illegal) {
	      mm.addRule(mode.illegal, { type: "illegal" });
	    }

	    return mm;
	  }

	  /** skip vs abort vs ignore
	   *
	   * @skip   - The mode is still entered and exited normally (and contains rules apply),
	   *           but all content is held and added to the parent buffer rather than being
	   *           output when the mode ends.  Mostly used with `sublanguage` to build up
	   *           a single large buffer than can be parsed by sublanguage.
	   *
	   *             - The mode begin ands ends normally.
	   *             - Content matched is added to the parent mode buffer.
	   *             - The parser cursor is moved forward normally.
	   *
	   * @abort  - A hack placeholder until we have ignore.  Aborts the mode (as if it
	   *           never matched) but DOES NOT continue to match subsequent `contains`
	   *           modes.  Abort is bad/suboptimal because it can result in modes
	   *           farther down not getting applied because an earlier rule eats the
	   *           content but then aborts.
	   *
	   *             - The mode does not begin.
	   *             - Content matched by `begin` is added to the mode buffer.
	   *             - The parser cursor is moved forward accordingly.
	   *
	   * @ignore - Ignores the mode (as if it never matched) and continues to match any
	   *           subsequent `contains` modes.  Ignore isn't technically possible with
	   *           the current parser implementation.
	   *
	   *             - The mode does not begin.
	   *             - Content matched by `begin` is ignored.
	   *             - The parser cursor is not moved forward.
	   */

	  /**
	   * Compiles an individual mode
	   *
	   * This can raise an error if the mode contains certain detectable known logic
	   * issues.
	   * @param {Mode} mode
	   * @param {CompiledMode | null} [parent]
	   * @returns {CompiledMode | never}
	   */
	  function compileMode(mode, parent) {
	    const cmode = /** @type CompiledMode */ (mode);
	    if (mode.isCompiled) return cmode;

	    [
	      scopeClassName,
	      // do this early so compiler extensions generally don't have to worry about
	      // the distinction between match/begin
	      compileMatch,
	      MultiClass,
	      beforeMatchExt
	    ].forEach(ext => ext(mode, parent));

	    language.compilerExtensions.forEach(ext => ext(mode, parent));

	    // __beforeBegin is considered private API, internal use only
	    mode.__beforeBegin = null;

	    [
	      beginKeywords,
	      // do this later so compiler extensions that come earlier have access to the
	      // raw array if they wanted to perhaps manipulate it, etc.
	      compileIllegal,
	      // default to 1 relevance if not specified
	      compileRelevance
	    ].forEach(ext => ext(mode, parent));

	    mode.isCompiled = true;

	    let keywordPattern = null;
	    if (typeof mode.keywords === "object" && mode.keywords.$pattern) {
	      // we need a copy because keywords might be compiled multiple times
	      // so we can't go deleting $pattern from the original on the first
	      // pass
	      mode.keywords = Object.assign({}, mode.keywords);
	      keywordPattern = mode.keywords.$pattern;
	      delete mode.keywords.$pattern;
	    }
	    keywordPattern = keywordPattern || /\w+/;

	    if (mode.keywords) {
	      mode.keywords = compileKeywords(mode.keywords, language.case_insensitive);
	    }

	    cmode.keywordPatternRe = langRe(keywordPattern, true);

	    if (parent) {
	      if (!mode.begin) mode.begin = /\B|\b/;
	      cmode.beginRe = langRe(cmode.begin);
	      if (!mode.end && !mode.endsWithParent) mode.end = /\B|\b/;
	      if (mode.end) cmode.endRe = langRe(cmode.end);
	      cmode.terminatorEnd = source(cmode.end) || '';
	      if (mode.endsWithParent && parent.terminatorEnd) {
	        cmode.terminatorEnd += (mode.end ? '|' : '') + parent.terminatorEnd;
	      }
	    }
	    if (mode.illegal) cmode.illegalRe = langRe(/** @type {RegExp | string} */ (mode.illegal));
	    if (!mode.contains) mode.contains = [];

	    mode.contains = [].concat(...mode.contains.map(function(c) {
	      return expandOrCloneMode(c === 'self' ? mode : c);
	    }));
	    mode.contains.forEach(function(c) { compileMode(/** @type Mode */ (c), cmode); });

	    if (mode.starts) {
	      compileMode(mode.starts, parent);
	    }

	    cmode.matcher = buildModeRegex(cmode);
	    return cmode;
	  }

	  if (!language.compilerExtensions) language.compilerExtensions = [];

	  // self is not valid at the top-level
	  if (language.contains && language.contains.includes('self')) {
	    throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");
	  }

	  // we need a null object, which inherit will guarantee
	  language.classNameAliases = inherit$1(language.classNameAliases || {});

	  return compileMode(/** @type Mode */ (language));
	}

	/**
	 * Determines if a mode has a dependency on it's parent or not
	 *
	 * If a mode does have a parent dependency then often we need to clone it if
	 * it's used in multiple places so that each copy points to the correct parent,
	 * where-as modes without a parent can often safely be re-used at the bottom of
	 * a mode chain.
	 *
	 * @param {Mode | null} mode
	 * @returns {boolean} - is there a dependency on the parent?
	 * */
	function dependencyOnParent(mode) {
	  if (!mode) return false;

	  return mode.endsWithParent || dependencyOnParent(mode.starts);
	}

	/**
	 * Expands a mode or clones it if necessary
	 *
	 * This is necessary for modes with parental dependenceis (see notes on
	 * `dependencyOnParent`) and for nodes that have `variants` - which must then be
	 * exploded into their own individual modes at compile time.
	 *
	 * @param {Mode} mode
	 * @returns {Mode | Mode[]}
	 * */
	function expandOrCloneMode(mode) {
	  if (mode.variants && !mode.cachedVariants) {
	    mode.cachedVariants = mode.variants.map(function(variant) {
	      return inherit$1(mode, { variants: null }, variant);
	    });
	  }

	  // EXPAND
	  // if we have variants then essentially "replace" the mode with the variants
	  // this happens in compileMode, where this function is called from
	  if (mode.cachedVariants) {
	    return mode.cachedVariants;
	  }

	  // CLONE
	  // if we have dependencies on parents then we need a unique
	  // instance of ourselves, so we can be reused with many
	  // different parents without issue
	  if (dependencyOnParent(mode)) {
	    return inherit$1(mode, { starts: mode.starts ? inherit$1(mode.starts) : null });
	  }

	  if (Object.isFrozen(mode)) {
	    return inherit$1(mode);
	  }

	  // no special dependency issues, just return ourselves
	  return mode;
	}

	var version = "11.13.0";

	class HTMLInjectionError extends Error {
	  constructor(reason, html) {
	    super(reason);
	    this.name = "HTMLInjectionError";
	    this.html = html;
	  }
	}

	/*
	Syntax highlighting with language autodetection.
	https://highlightjs.org/
	*/



	/**
	@typedef {import('highlight.js').Mode} Mode
	@typedef {import('highlight.js').CompiledMode} CompiledMode
	@typedef {import('highlight.js').CompiledScope} CompiledScope
	@typedef {import('highlight.js').Language} Language
	@typedef {import('highlight.js').HLJSApi} HLJSApi
	@typedef {import('highlight.js').HLJSPlugin} HLJSPlugin
	@typedef {import('highlight.js').PluginEvent} PluginEvent
	@typedef {import('highlight.js').HLJSOptions} HLJSOptions
	@typedef {import('highlight.js').LanguageFn} LanguageFn
	@typedef {import('highlight.js').HighlightedHTMLElement} HighlightedHTMLElement
	@typedef {import('highlight.js').BeforeHighlightContext} BeforeHighlightContext
	@typedef {import('highlight.js/private').MatchType} MatchType
	@typedef {import('highlight.js/private').KeywordData} KeywordData
	@typedef {import('highlight.js/private').EnhancedMatch} EnhancedMatch
	@typedef {import('highlight.js/private').AnnotatedError} AnnotatedError
	@typedef {import('highlight.js').AutoHighlightResult} AutoHighlightResult
	@typedef {import('highlight.js').HighlightAllOptions} HighlightAllOptions
	@typedef {import('highlight.js').HighlightOptions} HighlightOptions
	@typedef {import('highlight.js').HighlightResult} HighlightResult
	*/


	const escape = escapeHTML;
	const inherit = inherit$1;
	const NO_MATCH = Symbol("nomatch");
	const MAX_KEYWORD_HITS = 7;

	/**
	 * @param {any} hljs - object that is extended (legacy)
	 * @returns {HLJSApi}
	 */
	const HLJS = function(hljs) {
	  // Global internal variables used within the highlight.js library.
	  /** @type {Record<string, Language>} */
	  const languages = Object.create(null);
	  /** @type {Record<string, string>} */
	  const aliases = Object.create(null);
	  /** @type {HLJSPlugin[]} */
	  const plugins = [];

	  // safe/production mode - swallows more errors, tries to keep running
	  // even if a single syntax or parse hits a fatal error
	  let SAFE_MODE = true;
	  const LANGUAGE_NOT_FOUND = "Could not find the language '{}', did you forget to load/include a language module?";
	  /** @type {Language} */
	  const PLAINTEXT_LANGUAGE = { disableAutodetect: true, name: 'Plain text', contains: [] };

	  // Global options used when within external APIs. This is modified when
	  // calling the `hljs.configure` function.
	  /** @type HLJSOptions */
	  let options = {
	    ignoreUnescapedHTML: false,
	    throwUnescapedHTML: false,
	    noHighlightRe: /^(no-?highlight)$/i,
	    languageDetectRe: /\blang(?:uage)?-([\w-]+)\b/i,
	    classPrefix: 'hljs-',
	    cssSelector: 'pre code',
	    languages: null,
	    // beta configuration options, subject to change, welcome to discuss
	    // https://github.com/highlightjs/highlight.js/issues/1086
	    __emitter: TokenTreeEmitter
	  };

	  /* Utility functions */

	  /**
	   * Tests a language name to see if highlighting should be skipped
	   * @param {string} languageName
	   */
	  function shouldNotHighlight(languageName) {
	    return options.noHighlightRe.test(languageName);
	  }

	  /**
	   * @param {HighlightedHTMLElement} block - the HTML element to determine language for
	   */
	  function blockLanguage(block) {
	    let classes = block.className + ' ';

	    classes += block.parentNode ? block.parentNode.className : '';

	    // language-* takes precedence over non-prefixed class names.
	    const match = options.languageDetectRe.exec(classes);
	    if (match) {
	      const language = getLanguage(match[1]);
	      if (!language) {
	        warn(LANGUAGE_NOT_FOUND.replace("{}", match[1]));
	        warn("Falling back to no-highlight mode for this block.", block);
	      }
	      return language ? match[1] : 'no-highlight';
	    }

	    return classes
	      .split(/\s+/)
	      .find((_class) => shouldNotHighlight(_class) || getLanguage(_class));
	  }

	  /**
	   * Core highlighting function.
	   *
	   * OLD API
	   * highlight(lang, code, ignoreIllegals, continuation)
	   *
	   * NEW API
	   * highlight(code, {lang, ignoreIllegals})
	   *
	   * @param {string} codeOrLanguageName - the language to use for highlighting
	   * @param {string | HighlightOptions} optionsOrCode - the code to highlight
	   * @param {boolean} [ignoreIllegals] - whether to ignore illegal matches, default is to bail
	   *
	   * @returns {HighlightResult} Result - an object that represents the result
	   * @property {string} language - the language name
	   * @property {number} relevance - the relevance score
	   * @property {string} value - the highlighted HTML code
	   * @property {string} code - the original raw code
	   * @property {CompiledMode[]} top - mode stack (continuation)
	   * @property {boolean} illegal - indicates whether any illegal matches were found
	  */
	  function highlight(codeOrLanguageName, optionsOrCode, ignoreIllegals) {
	    let code = "";
	    let languageName = "";
	    if (typeof optionsOrCode === "object") {
	      code = codeOrLanguageName;
	      ignoreIllegals = optionsOrCode.ignoreIllegals;
	      languageName = optionsOrCode.language;
	    } else {
	      // old API
	      deprecated("10.7.0", "highlight(lang, code, ...args) has been deprecated.");
	      deprecated("10.7.0", "Please use highlight(code, options) instead.\nhttps://github.com/highlightjs/highlight.js/issues/2277");
	      languageName = codeOrLanguageName;
	      code = optionsOrCode;
	    }

	    // https://github.com/highlightjs/highlight.js/issues/3149
	    // eslint-disable-next-line no-undefined
	    if (ignoreIllegals === undefined) { ignoreIllegals = true; }

	    /** @type {BeforeHighlightContext} */
	    const context = {
	      code,
	      language: languageName
	    };
	    // the plugin can change the desired language or the code to be highlighted
	    // just be changing the object it was passed
	    fire("before:highlight", context);

	    // a before plugin can usurp the result completely by providing it's own
	    // in which case we don't even need to call highlight
	    const result = context.result
	      ? context.result
	      : _highlight(context.language, context.code, ignoreIllegals);

	    result.code = context.code;
	    // the plugin can change anything in result to suite it
	    fire("after:highlight", result);

	    return result;
	  }

	  /**
	   * private highlight that's used internally and does not fire callbacks
	   *
	   * @param {string} languageName - the language to use for highlighting
	   * @param {string} codeToHighlight - the code to highlight
	   * @param {boolean?} [ignoreIllegals] - whether to ignore illegal matches, default is to bail
	    * @param {CompiledMode[]?} [continuation] - mode stack to resume, if any
	    * @returns {HighlightResult} - result of the highlight operation
	   */
	  function _highlight(languageName, codeToHighlight, ignoreIllegals, continuation) {
	    const keywordHits = Object.create(null);

	    /**
	     * Return keyword data if a match is a keyword
	     * @param {CompiledMode} mode - current mode
	     * @param {string} matchText - the textual match
	     * @returns {KeywordData | false}
	     */
	    function keywordData(mode, matchText) {
	      return mode.keywords[matchText];
	    }

	    function processKeywords() {
	      if (!top.keywords) {
	        emitter.addText(modeBuffer);
	        return;
	      }

	      let lastIndex = 0;
	      top.keywordPatternRe.lastIndex = 0;
	      let match = top.keywordPatternRe.exec(modeBuffer);
	      let buf = "";

	      while (match) {
	        buf += modeBuffer.substring(lastIndex, match.index);
	        const word = language.case_insensitive ? match[0].toLowerCase() : match[0];
	        const data = keywordData(top, word);
	        if (data) {
	          const [kind, keywordRelevance] = data;
	          emitter.addText(buf);
	          buf = "";

	          keywordHits[word] = (keywordHits[word] || 0) + 1;
	          if (keywordHits[word] <= MAX_KEYWORD_HITS) relevance += keywordRelevance;
	          if (kind.startsWith("_")) {
	            // _ implied for relevance only, do not highlight
	            // by applying a class name
	            buf += match[0];
	          } else {
	            const cssClass = language.classNameAliases[kind] || kind;
	            emitKeyword(match[0], cssClass);
	          }
	        } else {
	          buf += match[0];
	        }
	        lastIndex = top.keywordPatternRe.lastIndex;
	        match = top.keywordPatternRe.exec(modeBuffer);
	      }
	      buf += modeBuffer.substring(lastIndex);
	      emitter.addText(buf);
	    }

	    function processSubLanguage() {
	      if (modeBuffer === "") return;
	      /** @type HighlightResult */
	      let result = null;

	      if (typeof top.subLanguage === 'string') {
	        if (!languages[top.subLanguage]) {
	          emitter.addText(modeBuffer);
	          return;
	        }
	        result = _highlight(top.subLanguage, modeBuffer, true, continuations[top.subLanguage]);
	        continuations[top.subLanguage] = /** @type {CompiledMode[]} */ (result._top);
	      } else {
	        result = highlightAuto(modeBuffer, top.subLanguage.length ? top.subLanguage : null);
	      }

	      // Counting embedded language score towards the host language may be disabled
	      // with zeroing the containing mode relevance. Use case in point is Markdown that
	      // allows XML everywhere and makes every XML snippet to have a much larger Markdown
	      // score.
	      if (top.relevance > 0) {
	        relevance += result.relevance;
	      }
	      emitter.__addSublanguage(result._emitter, result.language);
	    }

	    function processBuffer() {
	      if (top.subLanguage != null) {
	        processSubLanguage();
	      } else {
	        processKeywords();
	      }
	      modeBuffer = '';
	    }

	    /**
	     * @param {string} text
	     * @param {string} scope
	     */
	    function emitKeyword(keyword, scope) {
	      if (keyword === "") return;

	      emitter.startScope(scope);
	      emitter.addText(keyword);
	      emitter.endScope();
	    }

	    /**
	     * @param {CompiledScope} scope
	     * @param {RegExpMatchArray} match
	     */
	    function emitMultiClass(scope, match) {
	      let i = 1;
	      const max = match.length - 1;
	      while (i <= max) {
	        if (!scope._emit[i]) { i++; continue; }
	        const klass = language.classNameAliases[scope[i]] || scope[i];
	        const text = match[i];
	        if (klass) {
	          emitKeyword(text, klass);
	        } else {
	          modeBuffer = text;
	          processKeywords();
	          modeBuffer = "";
	        }
	        i++;
	      }
	    }

	    /**
	     * @param {CompiledMode} mode - new mode to start
	     * @param {RegExpMatchArray} match
	     */
	    function startNewMode(mode, match) {
	      if (mode.scope && typeof mode.scope === "string") {
	        emitter.openNode(language.classNameAliases[mode.scope] || mode.scope);
	      }
	      if (mode.beginScope) {
	        // beginScope just wraps the begin match itself in a scope
	        if (mode.beginScope._wrap) {
	          emitKeyword(modeBuffer, language.classNameAliases[mode.beginScope._wrap] || mode.beginScope._wrap);
	          modeBuffer = "";
	        } else if (mode.beginScope._multi) {
	          // at this point modeBuffer should just be the match
	          emitMultiClass(mode.beginScope, match);
	          modeBuffer = "";
	        }
	      }

	      modeStack.push(mode);
	      top = mode;
	      return top;
	    }

	    /**
	     * @param {number} stackIndex - index in modeStack of the mode to potentially end
	     * @param {RegExpMatchArray} match - the latest match
	     * @param {string} matchPlusRemainder - match plus remainder of content
	     * @returns {number | null} - stack index of mode to close through, or null to continue
	     */
	    function endOfMode(stackIndex, match, matchPlusRemainder) {
	      const mode = modeStack[stackIndex];
	      let matched = startsWith(mode.endRe, matchPlusRemainder);

	      if (matched) {
	        if (mode["on:end"]) {
	          const resp = new Response(mode);
	          mode["on:end"](match, resp);
	          if (resp.isMatchIgnored) matched = false;
	        }

	        if (matched) {
	          while (modeStack[stackIndex].endsParent && stackIndex > 0) {
	            stackIndex--;
	          }
	          return stackIndex;
	        }
	      }
	      // even if on:end fires an `ignore` it's still possible
	      // that we might trigger the end node because of a parent mode
	      if (mode.endsWithParent && stackIndex > 0) {
	        return endOfMode(stackIndex - 1, match, matchPlusRemainder);
	      }
	      return null;
	    }

	    /**
	     * Handle matching but then ignoring a sequence of text
	     *
	     * @param {string} lexeme - string containing full match text
	     */
	    function doIgnore(lexeme) {
	      if (top.matcher.regexIndex === 0) {
	        // no more regexes to potentially match here, so we move the cursor forward one
	        // space
	        modeBuffer += lexeme[0];
	        return 1;
	      } else {
	        // no need to move the cursor, we still have additional regexes to try and
	        // match at this very spot
	        resumeScanAtSamePosition = true;
	        return 0;
	      }
	    }

	    /**
	     * Handle the start of a new potential mode match
	     *
	     * @param {EnhancedMatch} match - the current match
	     * @returns {number} how far to advance the parse cursor
	     */
	    function doBeginMatch(match) {
	      const lexeme = match[0];
	      const newMode = match.rule;

	      const resp = new Response(newMode);
	      // first internal before callbacks, then the public ones
	      const beforeCallbacks = [newMode.__beforeBegin, newMode["on:begin"]];
	      for (const cb of beforeCallbacks) {
	        if (!cb) continue;
	        cb(match, resp);
	        if (resp.isMatchIgnored) return doIgnore(lexeme);
	      }

	      if (newMode.skip) {
	        modeBuffer += lexeme;
	      } else {
	        if (newMode.excludeBegin) {
	          modeBuffer += lexeme;
	        }
	        processBuffer();
	        if (!newMode.returnBegin && !newMode.excludeBegin) {
	          modeBuffer = lexeme;
	        }
	      }
	      startNewMode(newMode, match);
	      return newMode.returnBegin ? 0 : lexeme.length;
	    }

	    /**
	     * Handle the potential end of mode
	     *
	     * @param {RegExpMatchArray} match - the current match
	     */
	    function doEndMatch(match) {
	      const lexeme = match[0];
	      const matchPlusRemainder = codeToHighlight.substring(match.index);

	      const endIndex = endOfMode(modeStack.length - 1, match, matchPlusRemainder);
	      if (endIndex === null) { return NO_MATCH; }

	      const endMode = modeStack[endIndex];
	      const origin = top;
	      if (top.endScope && top.endScope._wrap) {
	        processBuffer();
	        emitKeyword(lexeme, top.endScope._wrap);
	      } else if (top.endScope && top.endScope._multi) {
	        processBuffer();
	        emitMultiClass(top.endScope, match);
	      } else if (origin.skip) {
	        modeBuffer += lexeme;
	      } else {
	        if (!(origin.returnEnd || origin.excludeEnd)) {
	          modeBuffer += lexeme;
	        }
	        processBuffer();
	        if (origin.excludeEnd) {
	          modeBuffer = lexeme;
	        }
	      }
	      // pop through endMode (leave its parent on top)
	      while (modeStack.length > endIndex) {
	        if (top.scope) {
	          emitter.closeNode();
	        }
	        if (!top.skip && !top.subLanguage) {
	          relevance += top.relevance;
	        }
	        modeStack.pop();
	        top = modeStack[modeStack.length - 1];
	      }
	      if (endMode.starts) {
	        startNewMode(endMode.starts, match);
	      }
	      return origin.returnEnd ? 0 : lexeme.length;
	    }

	    function processContinuations() {
	      // reopen scopes for modes above the language root (index 0)
	      for (let i = 1; i < modeStack.length; i++) {
	        const scope = modeStack[i].scope;
	        if (scope) {
	          emitter.openNode(scope);
	        }
	      }
	    }

	    /** @type {{type?: MatchType, index?: number, rule?: Mode}}} */
	    let lastMatch = {};

	    /**
	     *  Process an individual match
	     *
	     * @param {string} textBeforeMatch - text preceding the match (since the last match)
	     * @param {EnhancedMatch} [match] - the match itself
	     */
	    function processLexeme(textBeforeMatch, match) {
	      const lexeme = match && match[0];

	      // add non-matched text to the current mode buffer
	      modeBuffer += textBeforeMatch;

	      if (lexeme == null) {
	        processBuffer();
	        return 0;
	      }

	      // we've found a 0 width match and we're stuck, so we need to advance
	      // this happens when we have badly behaved rules that have optional matchers to the degree that
	      // sometimes they can end up matching nothing at all
	      // Ref: https://github.com/highlightjs/highlight.js/issues/2140
	      if (lastMatch.type === "begin" && match.type === "end" && lastMatch.index === match.index && lexeme === "") {
	        // spit the "skipped" character that our regex choked on back into the output sequence
	        modeBuffer += codeToHighlight.slice(match.index, match.index + 1);
	        if (!SAFE_MODE) {
	          /** @type {AnnotatedError} */
	          const err = new Error(`0 width match regex (${languageName})`);
	          err.languageName = languageName;
	          err.badRule = lastMatch.rule;
	          throw err;
	        }
	        return 1;
	      }
	      lastMatch = match;

	      if (match.type === "begin") {
	        return doBeginMatch(match);
	      } else if (match.type === "illegal" && !ignoreIllegals) {
	        // illegal match, we do not continue processing
	        /** @type {AnnotatedError} */
	        const err = new Error('Illegal lexeme "' + lexeme + '" for mode "' + (top.scope || '<unnamed>') + '"');
	        err.mode = top;
	        throw err;
	      } else if (match.type === "end") {
	        const processed = doEndMatch(match);
	        if (processed !== NO_MATCH) {
	          return processed;
	        }
	      }

	      // edge case for when illegal matches $ (end of line/text) which is technically
	      // a 0 width match but not a begin/end match so it's not caught by the
	      // first handler (when `ignoreIllegals` is true)
	      if (match.type === "illegal" && lexeme === "") {
	        if (match.index === codeToHighlight.length) ; else {
	          // matched literal `\n` (with `$`) so we must manually add the newline
	          // itself to the modeBuffer so it is not lost when we advance the cursor
	          modeBuffer += "\n";
	        }
	        return 1;
	      }

	      // infinite loops are BAD, this is a last ditch catch all. if we have a
	      // decent number of iterations yet our index (cursor position in our
	      // parsing) still 3x behind our index then something is very wrong
	      // so we bail
	      if (iterations > 100000 && iterations > match.index * 3) {
	        const err = new Error('potential infinite loop, way more iterations than matches');
	        throw err;
	      }

	      /*
	      Why might be find ourselves here?  An potential end match that was
	      triggered but could not be completed.  IE, `doEndMatch` returned NO_MATCH.
	      (this could be because a callback requests the match be ignored, etc)

	      This causes no real harm other than stopping a few times too many.
	      */

	      modeBuffer += lexeme;
	      return lexeme.length;
	    }

	    const language = getLanguage(languageName);
	    if (!language) {
	      error(LANGUAGE_NOT_FOUND.replace("{}", languageName));
	      throw new Error('Unknown language: "' + languageName + '"');
	    }

	    const md = compileLanguage(language);
	    let result = '';
	    /** @type {CompiledMode[]} */
	    const modeStack = continuation ? continuation.slice() : [md];
	    /** @type {CompiledMode} */
	    let top = modeStack[modeStack.length - 1];
	    /** @type Record<string,CompiledMode[]> */
	    const continuations = {}; // keep continuations for sub-languages
	    const emitter = new options.__emitter(options);
	    processContinuations();
	    let modeBuffer = '';
	    let relevance = 0;
	    let index = 0;
	    let iterations = 0;
	    let resumeScanAtSamePosition = false;

	    try {
	      if (!language.__emitTokens) {
	        top.matcher.considerAll();

	        for (;;) {
	          iterations++;
	          if (resumeScanAtSamePosition) {
	            // only regexes not matched previously will now be
	            // considered for a potential match
	            resumeScanAtSamePosition = false;
	          } else {
	            top.matcher.considerAll();
	          }
	          top.matcher.lastIndex = index;

	          const match = top.matcher.exec(codeToHighlight);
	          // console.log("match", match[0], match.rule && match.rule.begin)

	          if (!match) break;

	          const beforeMatch = codeToHighlight.substring(index, match.index);
	          const processedCount = processLexeme(beforeMatch, match);
	          index = match.index + processedCount;
	        }
	        processLexeme(codeToHighlight.substring(index));
	      } else {
	        language.__emitTokens(codeToHighlight, emitter);
	      }

	      emitter.finalize();
	      result = emitter.toHTML();

	      return {
	        language: languageName,
	        value: result,
	        relevance,
	        illegal: false,
	        _emitter: emitter,
	        _top: modeStack
	      };
	    } catch (err) {
	      if (err.message && err.message.includes('Illegal')) {
	        return {
	          language: languageName,
	          value: escape(codeToHighlight),
	          illegal: true,
	          relevance: 0,
	          _illegalBy: {
	            message: err.message,
	            index,
	            context: codeToHighlight.slice(index - 100, index + 100),
	            mode: err.mode,
	            resultSoFar: result
	          },
	          _emitter: emitter
	        };
	      } else if (SAFE_MODE) {
	        return {
	          language: languageName,
	          value: escape(codeToHighlight),
	          illegal: false,
	          relevance: 0,
	          errorRaised: err,
	          _emitter: emitter,
	          _top: modeStack
	        };
	      } else {
	        throw err;
	      }
	    }
	  }

	  /**
	   * returns a valid highlight result, without actually doing any actual work,
	   * auto highlight starts with this and it's possible for small snippets that
	   * auto-detection may not find a better match
	   * @param {string} code
	   * @returns {HighlightResult}
	   */
	  function justTextHighlightResult(code) {
	    const result = {
	      value: escape(code),
	      illegal: false,
	      relevance: 0,
	      _top: [PLAINTEXT_LANGUAGE],
	      _emitter: new options.__emitter(options)
	    };
	    result._emitter.addText(code);
	    return result;
	  }

	  /**
	  Highlighting with language detection. Accepts a string with the code to
	  highlight. Returns an object with the following properties:

	  - language (detected language)
	  - relevance (int)
	  - value (an HTML string with highlighting markup)
	  - secondBest (object with the same structure for second-best heuristically
	    detected language, may be absent)

	    @param {string} code
	    @param {Array<string>} [languageSubset]
	    @returns {AutoHighlightResult}
	  */
	  function highlightAuto(code, languageSubset) {
	    languageSubset = languageSubset || options.languages || Object.keys(languages);
	    const plaintext = justTextHighlightResult(code);

	    const results = languageSubset.filter(getLanguage).filter(autoDetection).map(name =>
	      _highlight(name, code, false)
	    );
	    results.unshift(plaintext); // plaintext is always an option

	    const sorted = results.sort((a, b) => {
	      // sort base on relevance
	      if (a.relevance !== b.relevance) return b.relevance - a.relevance;

	      // always award the tie to the base language
	      // ie if C++ and Arduino are tied, it's more likely to be C++
	      if (a.language && b.language) {
	        if (getLanguage(a.language).supersetOf === b.language) {
	          return 1;
	        } else if (getLanguage(b.language).supersetOf === a.language) {
	          return -1;
	        }
	      }

	      // otherwise say they are equal, which has the effect of sorting on
	      // relevance while preserving the original ordering - which is how ties
	      // have historically been settled, ie the language that comes first always
	      // wins in the case of a tie
	      return 0;
	    });

	    const [best, secondBest] = sorted;

	    /** @type {AutoHighlightResult} */
	    const result = best;
	    result.secondBest = secondBest;

	    return result;
	  }

	  /**
	   * Builds new class name for block given the language name
	   *
	   * @param {HTMLElement} element
	   * @param {string} [currentLang]
	   * @param {string} [resultLang]
	   */
	  function updateClassName(element, currentLang, resultLang) {
	    const language = (currentLang && aliases[currentLang]) || resultLang;

	    element.classList.add("hljs");
	    element.classList.add(`language-${language}`);
	  }

	  /**
	   * Applies highlighting to a DOM node containing code.
	   *
	   * @param {HighlightedHTMLElement} element - the HTML element to highlight
	  */
	  function highlightElement(element) {
	    /** @type HTMLElement */
	    let node = null;
	    const language = blockLanguage(element);

	    if (shouldNotHighlight(language)) return;

	    fire("before:highlightElement",
	      { el: element, language });

	    if (element.dataset.highlighted) {
	      console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.", element);
	      return;
	    }

	    // we should be all text, no child nodes (unescaped HTML) - this is possibly
	    // an HTML injection attack - it's likely too late if this is already in
	    // production (the code has likely already done its damage by the time
	    // we're seeing it)... but we yell loudly about this so that hopefully it's
	    // more likely to be caught in development before making it to production
	    if (element.children.length > 0) {
	      if (!options.ignoreUnescapedHTML) {
	        console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk.");
	        console.warn("https://github.com/highlightjs/highlight.js/wiki/security");
	        console.warn("The element with unescaped HTML:");
	        console.warn(element);
	      }
	      if (options.throwUnescapedHTML) {
	        const err = new HTMLInjectionError(
	          "One of your code blocks includes unescaped HTML.",
	          element.innerHTML
	        );
	        throw err;
	      }
	    }

	    node = element;
	    const text = node.textContent;
	    const result = language ? highlight(text, { language, ignoreIllegals: true }) : highlightAuto(text);

	    element.innerHTML = result.value;
	    element.dataset.highlighted = "yes";
	    updateClassName(element, language, result.language);
	    element.result = {
	      language: result.language,
	      // TODO: remove with version 11.0
	      re: result.relevance,
	      relevance: result.relevance
	    };
	    if (result.secondBest) {
	      element.secondBest = {
	        language: result.secondBest.language,
	        relevance: result.secondBest.relevance
	      };
	    }

	    fire("after:highlightElement", { el: element, result, text });
	  }

	  /**
	   * Updates highlight.js global options with the passed options
	   *
	   * @param {Partial<HLJSOptions>} userOptions
	   */
	  function configure(userOptions) {
	    options = inherit(options, userOptions);
	  }

	  // TODO: remove v12, deprecated
	  const initHighlighting = () => {
	    highlightAll();
	    deprecated("10.6.0", "initHighlighting() deprecated.  Use highlightAll() now.");
	  };

	  // TODO: remove v12, deprecated
	  function initHighlightingOnLoad() {
	    highlightAll();
	    deprecated("10.6.0", "initHighlightingOnLoad() deprecated.  Use highlightAll() now.");
	  }

	  let wantsHighlight = false;

	  /**
	   * auto-highlights all pre>code elements on the page (or within a given root)
	   *
	   * @param {HighlightAllOptions} [userOptions]
	   */
	  function highlightAll(userOptions) {
	    const root = (userOptions && userOptions.root) || document;

	    function boot() {
	      // if a highlight was requested before DOM was loaded, do now
	      highlightAll(userOptions);
	    }

	    // if we are called too early in the loading process
	    if (root === document && document.readyState === "loading") {
	      // make sure the event listener is only added once
	      if (!wantsHighlight) {
	        window.addEventListener('DOMContentLoaded', boot, false);
	      }
	      wantsHighlight = true;
	      return;
	    }

	    const blocks = root.querySelectorAll(options.cssSelector);
	    blocks.forEach(highlightElement);
	  }

	  /**
	   * Register a language grammar module
	   *
	   * @param {string} languageName
	   * @param {LanguageFn} languageDefinition
	   */
	  function registerLanguage(languageName, languageDefinition) {
	    let lang = null;
	    try {
	      lang = languageDefinition(hljs);
	    } catch (error$1) {
	      error("Language definition for '{}' could not be registered.".replace("{}", languageName));
	      // hard or soft error
	      if (!SAFE_MODE) { throw error$1; } else { error(error$1); }
	      // languages that have serious errors are replaced with essentially a
	      // "plaintext" stand-in so that the code blocks will still get normal
	      // css classes applied to them - and one bad language won't break the
	      // entire highlighter
	      lang = PLAINTEXT_LANGUAGE;
	    }
	    // give it a temporary name if it doesn't have one in the meta-data
	    if (!lang.name) lang.name = languageName;
	    languages[languageName] = lang;
	    lang.rawDefinition = languageDefinition.bind(null, hljs);

	    if (lang.aliases) {
	      registerAliases(lang.aliases, { languageName });
	    }
	  }

	  /**
	   * Remove a language grammar module
	   *
	   * @param {string} languageName
	   */
	  function unregisterLanguage(languageName) {
	    delete languages[languageName];
	    for (const alias of Object.keys(aliases)) {
	      if (aliases[alias] === languageName) {
	        delete aliases[alias];
	      }
	    }
	  }

	  /**
	   * @returns {string[]} List of language internal names
	   */
	  function listLanguages() {
	    return Object.keys(languages);
	  }

	  /**
	   * @param {string} name - name of the language to retrieve
	   * @returns {Language | undefined}
	   */
	  function getLanguage(name) {
	    name = (name || '').toLowerCase();
	    return languages[name] || languages[aliases[name]];
	  }

	  /**
	   *
	   * @param {string|string[]} aliasList - single alias or list of aliases
	   * @param {{languageName: string}} opts
	   */
	  function registerAliases(aliasList, { languageName }) {
	    if (typeof aliasList === 'string') {
	      aliasList = [aliasList];
	    }
	    aliasList.forEach(alias => { aliases[alias.toLowerCase()] = languageName; });
	  }

	  /**
	   * Determines if a given language has auto-detection enabled
	   * @param {string} name - name of the language
	   */
	  function autoDetection(name) {
	    const lang = getLanguage(name);
	    return lang && !lang.disableAutodetect;
	  }

	  /**
	   * Upgrades the old highlightBlock plugins to the new
	   * highlightElement API
	   * @param {HLJSPlugin} plugin
	   */
	  function upgradePluginAPI(plugin) {
	    // TODO: remove with v12
	    if (plugin["before:highlightBlock"] && !plugin["before:highlightElement"]) {
	      plugin["before:highlightElement"] = (data) => {
	        plugin["before:highlightBlock"](
	          Object.assign({ block: data.el }, data)
	        );
	      };
	    }
	    if (plugin["after:highlightBlock"] && !plugin["after:highlightElement"]) {
	      plugin["after:highlightElement"] = (data) => {
	        plugin["after:highlightBlock"](
	          Object.assign({ block: data.el }, data)
	        );
	      };
	    }
	  }

	  /**
	   * @param {HLJSPlugin} plugin
	   */
	  function addPlugin(plugin) {
	    upgradePluginAPI(plugin);
	    plugins.push(plugin);
	  }

	  /**
	   * @param {HLJSPlugin} plugin
	   */
	  function removePlugin(plugin) {
	    const index = plugins.indexOf(plugin);
	    if (index !== -1) {
	      plugins.splice(index, 1);
	    }
	  }

	  /**
	   *
	   * @param {PluginEvent} event
	   * @param {any} args
	   */
	  function fire(event, args) {
	    const cb = event;
	    plugins.forEach(function(plugin) {
	      if (plugin[cb]) {
	        plugin[cb](args);
	      }
	    });
	  }

	  /**
	   * DEPRECATED
	   * @param {HighlightedHTMLElement} el
	   */
	  function deprecateHighlightBlock(el) {
	    deprecated("10.7.0", "highlightBlock will be removed entirely in v12.0");
	    deprecated("10.7.0", "Please use highlightElement now.");

	    return highlightElement(el);
	  }

	  /* Interface definition */
	  Object.assign(hljs, {
	    highlight,
	    highlightAuto,
	    highlightAll,
	    highlightElement,
	    // TODO: Remove with v12 API
	    highlightBlock: deprecateHighlightBlock,
	    configure,
	    initHighlighting,
	    initHighlightingOnLoad,
	    registerLanguage,
	    unregisterLanguage,
	    listLanguages,
	    getLanguage,
	    registerAliases,
	    autoDetection,
	    inherit,
	    addPlugin,
	    removePlugin
	  });

	  hljs.debugMode = function() { SAFE_MODE = false; };
	  hljs.safeMode = function() { SAFE_MODE = true; };
	  hljs.versionString = version;

	  hljs.regex = {
	    concat: concat,
	    lookahead: lookahead,
	    either: either,
	    optional: optional,
	    anyNumberOfTimes: anyNumberOfTimes
	  };

	  for (const key in MODES) {
	    // @ts-ignore
	    if (typeof MODES[key] === "object") {
	      // @ts-ignore
	      deepFreeze(MODES[key]);
	    }
	  }

	  // merge all the modes/regexes into our main object
	  Object.assign(hljs, MODES);

	  return hljs;
	};

	// Other names for the variable may break build script
	const highlight = HLJS({});

	// returns a new instance of the highlighter to be used for extensions
	// check https://github.com/wooorm/lowlight/issues/47
	highlight.newInstance = () => HLJS({});

	core = highlight;
	highlight.HighlightJS = highlight;
	highlight.default = highlight;
	return core;
}var coreExports = /*@__PURE__*/ requireCore();
var HighlightJS = /*@__PURE__*/getDefaultExportFromCjs(coreExports);const IDENT_RE$1 = '[A-Za-z$_][0-9A-Za-z$_]*';

const KEYWORDS$1 = [
  "as", // for exports
  "in",
  "of",
  "if",
  "for",
  "while",
  "finally",
  "var",
  "new",
  "function",
  "do",
  "return",
  "void",
  "else",
  "break",
  "catch",
  "instanceof",
  "with",
  "throw",
  "case",
  "default",
  "try",
  "switch",
  "continue",
  "typeof",
  "delete",
  "let",
  "yield",
  "const",
  "class",
  // JS handles these with a special rule
  // "get",
  // "set",
  "debugger",
  "async",
  "await",
  "static",
  "import",
  "from",
  "export",
  "extends",
  // It's reached stage 3, which is "recommended for implementation":
  "using"
];
const LITERALS$1 = [
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "Infinity"
];

// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects
const TYPES$1 = [
  // Fundamental objects
  "Object",
  "Function",
  "Boolean",
  "Symbol",
  // numbers and dates
  "Math",
  "Date",
  "Number",
  "BigInt",
  // text
  "String",
  "RegExp",
  // Indexed collections
  "Array",
  "Float32Array",
  "Float64Array",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Int32Array",
  "Uint16Array",
  "Uint32Array",
  "BigInt64Array",
  "BigUint64Array",
  // Keyed collections
  "Set",
  "Map",
  "WeakSet",
  "WeakMap",
  // Structured data
  "ArrayBuffer",
  "SharedArrayBuffer",
  "Atomics",
  "DataView",
  "JSON",
  // Control abstraction objects
  "Promise",
  "Generator",
  "GeneratorFunction",
  "AsyncFunction",
  // Reflection
  "Reflect",
  "Proxy",
  // Internationalization
  "Intl",
  // WebAssembly
  "WebAssembly"
];

const ERROR_TYPES$1 = [
  "Error",
  "EvalError",
  "InternalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError"
];

const BUILT_IN_GLOBALS$1 = [
  "setInterval",
  "setTimeout",
  "clearInterval",
  "clearTimeout",

  "require",
  "exports",

  "eval",
  "isFinite",
  "isNaN",
  "parseFloat",
  "parseInt",
  "decodeURI",
  "decodeURIComponent",
  "encodeURI",
  "encodeURIComponent",
  "escape",
  "unescape"
];

const BUILT_IN_VARIABLES$1 = [
  "arguments",
  "this",
  "super",
  "console",
  "window",
  "document",
  "localStorage",
  "sessionStorage",
  "module",
  "self",
  "global" // Node.js
];

const BUILT_INS$1 = [].concat(
  BUILT_IN_GLOBALS$1,
  TYPES$1,
  ERROR_TYPES$1
);

/*
Language: JavaScript
Description: JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions.
Category: common, scripting, web
Website: https://developer.mozilla.org/en-US/docs/Web/JavaScript
*/


/** @type LanguageFn */
function javascript$1(hljs) {
  const regex = hljs.regex;
  /**
   * Takes a string like "<Booger" and checks to see
   * if we can find a matching "</Booger" later in the
   * content.
   * @param {RegExpMatchArray} match
   * @param {{after:number}} param1
   */
  const hasClosingTag = (match, { after }) => {
    const tag = "</" + match[0].slice(1);
    const pos = match.input.indexOf(tag, after);
    return pos !== -1;
  };

  const IDENT_RE$1$1 = IDENT_RE$1;
  const FRAGMENT = {
    begin: '<>',
    end: '</>'
  };
  // to avoid some special cases inside isTrulyOpeningTag
  const XML_SELF_CLOSING = /<[A-Za-z0-9\\._:-]+\s*\/>/;
  const XML_TAG = {
    begin: /<[A-Za-z0-9\\._:-]+/,
    end: /\/[A-Za-z0-9\\._:-]+>|\/>/,
    /**
     * @param {RegExpMatchArray} match
     * @param {CallbackResponse} response
     */
    isTrulyOpeningTag: (match, response) => {
      const afterMatchIndex = match[0].length + match.index;
      const nextChar = match.input[afterMatchIndex];
      if (
        // HTML should not include another raw `<` inside a tag
        // nested type?
        // `<Array<Array<number>>`, etc.
        nextChar === "<" ||
        // the , gives away that this is not HTML
        // `<T, A extends keyof T, V>`
        nextChar === "," ||
        // the [ gives away that this is a type assertion, not HTML
        // `<string[]>`
        nextChar === "["
        ) {
        response.ignoreMatch();
        return;
      }

      // `<something>`
      // Quite possibly a tag, lets look for a matching closing tag...
      if (nextChar === ">") {
        // if we cannot find a matching closing tag, then we
        // will ignore it
        if (!hasClosingTag(match, { after: afterMatchIndex })) {
          response.ignoreMatch();
        }
      }

      // `<blah />` (self-closing)
      // handled by simpleSelfClosing rule

      let m;
      const afterMatch = match.input.substring(afterMatchIndex);

      // some more template typing stuff
      //  <T = any>(key?: string) => Modify<
      if ((m = afterMatch.match(/^\s*=/))) {
        response.ignoreMatch();
        return;
      }

      // `<From extends string>`
      // technically this could be HTML, but it smells like a type
      // NOTE: This is ugh, but added specifically for https://github.com/highlightjs/highlight.js/issues/3276
      if ((m = afterMatch.match(/^\s+extends\s+/))) {
        if (m.index === 0) {
          response.ignoreMatch();
          // eslint-disable-next-line no-useless-return
          return;
        }
      }
    }
  };
  const KEYWORDS$1$1 = {
    $pattern: IDENT_RE$1,
    keyword: KEYWORDS$1,
    literal: LITERALS$1,
    built_in: BUILT_INS$1,
    "variable.language": BUILT_IN_VARIABLES$1
  };

  // https://tc39.es/ecma262/#sec-literals-numeric-literals
  const decimalDigits = '[0-9](_?[0-9])*';
  const frac = `\\.(${decimalDigits})`;
  // DecimalIntegerLiteral, including Annex B NonOctalDecimalIntegerLiteral
  // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
  const decimalInteger = `0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*`;
  const NUMBER = {
    className: 'number',
    variants: [
      // DecimalLiteral
      { begin: `(\\b(${decimalInteger})((${frac})|\\.)?|(${frac}))` +
        `[eE][+-]?(${decimalDigits})\\b` },
      { begin: `\\b(${decimalInteger})\\b((${frac})\\b|\\.)?|(${frac})\\b` },

      // DecimalBigIntegerLiteral
      { begin: `\\b(0|[1-9](_?[0-9])*)n\\b` },

      // NonDecimalIntegerLiteral
      { begin: "\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b" },
      { begin: "\\b0[bB][0-1](_?[0-1])*n?\\b" },
      { begin: "\\b0[oO][0-7](_?[0-7])*n?\\b" },

      // LegacyOctalIntegerLiteral (does not include underscore separators)
      // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
      { begin: "\\b0[0-7]+n?\\b" },
    ],
    relevance: 0
  };

  const SUBST = {
    className: 'subst',
    begin: '\\$\\{',
    end: '\\}',
    keywords: KEYWORDS$1$1,
    contains: [] // defined later
  };
  const HTML_TEMPLATE = {
    begin: '\.?html`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'xml'
    }
  };
  const CSS_TEMPLATE = {
    begin: '\.?css`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'css'
    }
  };
  const GRAPHQL_TEMPLATE = {
    begin: '\.?gql`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'graphql'
    }
  };
  const TEMPLATE_STRING = {
    className: 'string',
    begin: '`',
    end: '`',
    contains: [
      hljs.BACKSLASH_ESCAPE,
      SUBST
    ]
  };
  const JSDOC_COMMENT = hljs.COMMENT(
    /\/\*\*(?!\/)/,
    '\\*/',
    {
      relevance: 0,
      contains: [
        {
          begin: '(?=@[A-Za-z]+)',
          relevance: 0,
          contains: [
            {
              className: 'doctag',
              begin: '@[A-Za-z]+'
            },
            {
              className: 'type',
              begin: '\\{',
              end: '\\}',
              excludeEnd: true,
              excludeBegin: true,
              relevance: 0
            },
            {
              className: 'variable',
              begin: IDENT_RE$1$1 + '(?=\\s*(-)|$)',
              endsParent: true,
              relevance: 0
            },
            // eat spaces (not newlines) so we can find
            // types or variables
            {
              begin: /(?=[^\n])\s/,
              relevance: 0
            }
          ]
        }
      ]
    }
  );
  const COMMENT = {
    className: "comment",
    variants: [
      JSDOC_COMMENT,
      hljs.C_BLOCK_COMMENT_MODE,
      hljs.C_LINE_COMMENT_MODE
    ]
  };
  const VALUE_START_RE = '(' + hljs.RE_STARTERS_RE + '|\\b(case|return|throw)\\b)\\s*';
  const SUBST_INTERNALS = [
    hljs.APOS_STRING_MODE,
    hljs.QUOTE_STRING_MODE,
    HTML_TEMPLATE,
    CSS_TEMPLATE,
    GRAPHQL_TEMPLATE,
    TEMPLATE_STRING,
    // Skip numbers when they are part of a variable name
    { match: /\$\d+/ },
    NUMBER,
    // This is intentional:
    // See https://github.com/highlightjs/highlight.js/issues/3288
    // hljs.REGEXP_MODE
  ];
  SUBST.contains = SUBST_INTERNALS
    .concat({
      // we need to pair up {} inside our subst to prevent
      // it from ending too early by matching another }
      begin: /\{/,
      end: /\}/,
      keywords: KEYWORDS$1$1,
      contains: [
        "self",
        COMMENT,
        { match: /\+\+|--/, skip: true }, // a slash after a postfix operator is division
        { // A regexp in value position can itself contain // or /*.
          begin: regex.concat(VALUE_START_RE, /(?=\/)/),
          end: /(?=\S)/,
          keywords: 'return throw case',
          contains: [COMMENT, hljs.inherit(hljs.REGEXP_MODE, { endsParent: true })]
        }
      ].concat(SUBST_INTERNALS)
    });
  const SUBST_AND_COMMENTS = [].concat(COMMENT, SUBST.contains);
  const PARAMS_CONTAINS = SUBST_AND_COMMENTS.concat([
    // eat recursive parens in sub expressions
    {
      begin: /(\s*)\(/,
      end: /\)/,
      keywords: KEYWORDS$1$1,
      contains: ["self"].concat(SUBST_AND_COMMENTS)
    }
  ]);
  const PARAMS = {
    className: 'params',
    // convert this to negative lookbehind in v12
    begin: /(\s*)\(/, // to match the parms with
    end: /\)/,
    excludeBegin: true,
    excludeEnd: true,
    keywords: KEYWORDS$1$1,
    contains: PARAMS_CONTAINS
  };

  // ES6 classes
  const CLASS_OR_EXTENDS = {
    variants: [
      // class Car extends vehicle
      {
        match: [
          /class/,
          /\s+/,
          IDENT_RE$1$1,
          /\s+/,
          /extends/,
          /\s+/,
          regex.concat(IDENT_RE$1$1, "(", regex.concat(/\./, IDENT_RE$1$1), ")*")
        ],
        scope: {
          1: "keyword",
          3: "title.class",
          5: "keyword",
          7: "title.class.inherited"
        }
      },
      // class Car
      {
        match: [
          /class/,
          /\s+/,
          IDENT_RE$1$1
        ],
        scope: {
          1: "keyword",
          3: "title.class"
        }
      },

    ]
  };

  const CLASS_REFERENCE = {
    relevance: 0,
    match:
    regex.either(
      // Hard coded exceptions
      /\bJSON/,
      // Float32Array, OutT, Si18n
      /\b[A-Z][a-z]+([A-Z][a-z]*|\d[a-z]+|\d)*/,
      // CSSFactory, CSSFactoryT
      /\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,
      // FPs, FPsT
      /\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/,
      // P
      // single letters are not highlighted
      // BLAH
      // this will be flagged as a UPPER_CASE_CONSTANT instead
    ),
    scope: "title.class",
    keywords: {
      _: [
        // se we still get relevance credit for JS library classes
        ...TYPES$1,
        ...ERROR_TYPES$1
      ]
    }
  };

  const USE_STRICT = {
    label: "use_strict",
    scope: 'meta',
    relevance: 10,
    // whitespace on the directive's own line only, never across a line break (#4582)
    match: /^[^\S\r\n\u2028\u2029]*['"]use (strict|asm)['"]/
  };

  const FUNCTION_DEFINITION = {
    variants: [
      {
        match: [
          /function/,
          /\s+/,
          IDENT_RE$1$1,
          /(?=\s*\()/
        ]
      },
      // anonymous function
      {
        match: [
          /function/,
          /\s*(?=\()/
        ]
      }
    ],
    className: {
      1: "keyword",
      3: "title.function"
    },
    label: "func.def",
    contains: [ PARAMS ],
    illegal: /%/
  };

  const UPPER_CASE_CONSTANT = {
    relevance: 0,
    match: /\b[A-Z][A-Z_0-9]+\b/,
    className: "variable.constant"
  };

  function noneOf(list) {
    return regex.concat("(?!", list.join("|"), ")");
  }

  const FUNCTION_CALL = {
    match: regex.concat(
      /\b/,
      noneOf([
        ...BUILT_IN_GLOBALS$1,
        "super",
        "import",
        "await",
      ].map(x => `${x}\\s*\\(`)),
      IDENT_RE$1$1, regex.lookahead(/\s*\(/)),
    className: "title.function",
    relevance: 0
  };

  const PROPERTY_ACCESS = {
    begin: regex.concat(/\./, regex.lookahead(
      regex.concat(IDENT_RE$1$1, /(?![0-9A-Za-z$_(])/)
    )),
    end: IDENT_RE$1$1,
    excludeBegin: true,
    keywords: "prototype",
    className: "property",
    relevance: 0
  };

  const GETTER_OR_SETTER = {
    match: [
      /get|set/,
      /\s+/,
      IDENT_RE$1$1,
      /(?=\()/
    ],
    className: {
      1: "keyword",
      3: "title.function"
    },
    contains: [
      { // eat to avoid empty params
        begin: /\(\)/
      },
      PARAMS
    ]
  };

  const FUNC_LEAD_IN_RE = '(\\(' +
    '[^()]*(\\(' +
    '[^()]*(\\(' +
    '[^()]*' +
    '\\)[^()]*)*' +
    '\\)[^()]*)*' +
    '\\)|' + hljs.UNDERSCORE_IDENT_RE + ')\\s*=>';

  const FUNCTION_VARIABLE = {
    match: [
      /const|var|let/, /\s+/,
      IDENT_RE$1$1, /\s*/,
      /=\s*/,
      /(async\s*)?/, // async is optional
      regex.lookahead(FUNC_LEAD_IN_RE)
    ],
    keywords: "async",
    className: {
      1: "keyword",
      3: "title.function"
    },
    contains: [
      PARAMS
    ]
  };

  return {
    name: 'JavaScript',
    aliases: ['js', 'jsx', 'mjs', 'cjs'],
    keywords: KEYWORDS$1$1,
    // this will be extended by TypeScript
    exports: { PARAMS_CONTAINS, CLASS_REFERENCE, TEMPLATE_STRING },
    illegal: /#(?![$_A-Za-z])/,
    contains: [
      hljs.SHEBANG({
        label: "shebang",
        binary: "node",
        relevance: 5
      }),
      USE_STRICT,
      hljs.APOS_STRING_MODE,
      hljs.QUOTE_STRING_MODE,
      HTML_TEMPLATE,
      CSS_TEMPLATE,
      GRAPHQL_TEMPLATE,
      TEMPLATE_STRING,
      COMMENT,
      // Skip numbers when they are part of a variable name
      { match: /\$\d+/ },
      NUMBER,
      CLASS_REFERENCE,
      {
        scope: 'attr',
        match: IDENT_RE$1$1 + regex.lookahead(':'),
        relevance: 0
      },
      FUNCTION_VARIABLE,
      { // "value" container
        begin: VALUE_START_RE,
        keywords: 'return throw case',
        relevance: 0,
        contains: [
          COMMENT,
          hljs.REGEXP_MODE,
          {
            className: 'function',
            // we have to count the parens to make sure we actually have the
            // correct bounding ( ) before the =>.  There could be any number of
            // sub-expressions inside also surrounded by parens.
            begin: FUNC_LEAD_IN_RE,
            returnBegin: true,
            end: '\\s*=>',
            contains: [
              {
                className: 'params',
                variants: [
                  {
                    begin: hljs.UNDERSCORE_IDENT_RE,
                    relevance: 0
                  },
                  {
                    className: null,
                    begin: /\(\s*\)/,
                    skip: true
                  },
                  {
                    begin: /(\s*)\(/,
                    end: /\)/,
                    excludeBegin: true,
                    excludeEnd: true,
                    keywords: KEYWORDS$1$1,
                    contains: PARAMS_CONTAINS
                  }
                ]
              }
            ]
          },
          { // could be a comma delimited list of params to a function call
            begin: /,/,
            relevance: 0
          },
          {
            match: /\s+/,
            relevance: 0
          },
          { // JSX
            variants: [
              { begin: FRAGMENT.begin, end: FRAGMENT.end },
              { match: XML_SELF_CLOSING },
              {
                begin: XML_TAG.begin,
                // we carefully check the opening tag to see if it truly
                // is a tag and not a false positive
                'on:begin': XML_TAG.isTrulyOpeningTag,
                end: XML_TAG.end
              }
            ],
            subLanguage: 'xml',
            contains: [
              {
                begin: XML_TAG.begin,
                end: XML_TAG.end,
                skip: true,
                contains: ['self']
              }
            ]
          }
        ],
      },
      FUNCTION_DEFINITION,
      {
        // prevent this from getting swallowed up by function
        // since they appear "function like"
        beginKeywords: "while if switch catch for"
      },
      {
        // we have to count the parens to make sure we actually have the correct
        // bounding ( ).  There could be any number of sub-expressions inside
        // also surrounded by parens.
        begin: '\\b(?!function)' + hljs.UNDERSCORE_IDENT_RE +
          '\\(' + // first parens
          '[^()]*(\\(' +
            '[^()]*(\\(' +
              '[^()]*' +
            '\\)[^()]*)*' +
          '\\)[^()]*)*' +
          '\\)\\s*\\{', // end parens
        returnBegin:true,
        label: "func.def",
        contains: [
          PARAMS,
          hljs.inherit(hljs.TITLE_MODE, { begin: IDENT_RE$1$1, className: "title.function" })
        ]
      },
      // catch ... so it won't trigger the property rule below
      {
        match: /\.\.\./,
        relevance: 0
      },
      PROPERTY_ACCESS,
      // hack: prevents detection of keywords in some circumstances
      // .keyword()
      // $keyword = x
      {
        match: '\\$' + IDENT_RE$1$1,
        relevance: 0
      },
      {
        match: [ /\bconstructor(?=\s*\()/ ],
        className: { 1: "title.function" },
        contains: [ PARAMS ]
      },
      FUNCTION_CALL,
      UPPER_CASE_CONSTANT,
      CLASS_OR_EXTENDS,
      GETTER_OR_SETTER,
      {
        match: /\$[(.]/ // relevance booster for a pattern common to JS libs: `$(something)` and `$.something`
      }
    ]
  };
}const IDENT_RE = '[A-Za-z$_][0-9A-Za-z$_]*';

const KEYWORDS = [
  "as", // for exports
  "in",
  "of",
  "if",
  "for",
  "while",
  "finally",
  "var",
  "new",
  "function",
  "do",
  "return",
  "void",
  "else",
  "break",
  "catch",
  "instanceof",
  "with",
  "throw",
  "case",
  "default",
  "try",
  "switch",
  "continue",
  "typeof",
  "delete",
  "let",
  "yield",
  "const",
  "class",
  // JS handles these with a special rule
  // "get",
  // "set",
  "debugger",
  "async",
  "await",
  "static",
  "import",
  "from",
  "export",
  "extends",
  // It's reached stage 3, which is "recommended for implementation":
  "using"
];
const LITERALS = [
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "Infinity"
];

// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects
const TYPES = [
  // Fundamental objects
  "Object",
  "Function",
  "Boolean",
  "Symbol",
  // numbers and dates
  "Math",
  "Date",
  "Number",
  "BigInt",
  // text
  "String",
  "RegExp",
  // Indexed collections
  "Array",
  "Float32Array",
  "Float64Array",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Int32Array",
  "Uint16Array",
  "Uint32Array",
  "BigInt64Array",
  "BigUint64Array",
  // Keyed collections
  "Set",
  "Map",
  "WeakSet",
  "WeakMap",
  // Structured data
  "ArrayBuffer",
  "SharedArrayBuffer",
  "Atomics",
  "DataView",
  "JSON",
  // Control abstraction objects
  "Promise",
  "Generator",
  "GeneratorFunction",
  "AsyncFunction",
  // Reflection
  "Reflect",
  "Proxy",
  // Internationalization
  "Intl",
  // WebAssembly
  "WebAssembly"
];

const ERROR_TYPES = [
  "Error",
  "EvalError",
  "InternalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError"
];

const BUILT_IN_GLOBALS = [
  "setInterval",
  "setTimeout",
  "clearInterval",
  "clearTimeout",

  "require",
  "exports",

  "eval",
  "isFinite",
  "isNaN",
  "parseFloat",
  "parseInt",
  "decodeURI",
  "decodeURIComponent",
  "encodeURI",
  "encodeURIComponent",
  "escape",
  "unescape"
];

const BUILT_IN_VARIABLES = [
  "arguments",
  "this",
  "super",
  "console",
  "window",
  "document",
  "localStorage",
  "sessionStorage",
  "module",
  "self",
  "global" // Node.js
];

const BUILT_INS = [].concat(
  BUILT_IN_GLOBALS,
  TYPES,
  ERROR_TYPES
);

/*
Language: JavaScript
Description: JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions.
Category: common, scripting, web
Website: https://developer.mozilla.org/en-US/docs/Web/JavaScript
*/


/** @type LanguageFn */
function javascript(hljs) {
  const regex = hljs.regex;
  /**
   * Takes a string like "<Booger" and checks to see
   * if we can find a matching "</Booger" later in the
   * content.
   * @param {RegExpMatchArray} match
   * @param {{after:number}} param1
   */
  const hasClosingTag = (match, { after }) => {
    const tag = "</" + match[0].slice(1);
    const pos = match.input.indexOf(tag, after);
    return pos !== -1;
  };

  const IDENT_RE$1 = IDENT_RE;
  const FRAGMENT = {
    begin: '<>',
    end: '</>'
  };
  // to avoid some special cases inside isTrulyOpeningTag
  const XML_SELF_CLOSING = /<[A-Za-z0-9\\._:-]+\s*\/>/;
  const XML_TAG = {
    begin: /<[A-Za-z0-9\\._:-]+/,
    end: /\/[A-Za-z0-9\\._:-]+>|\/>/,
    /**
     * @param {RegExpMatchArray} match
     * @param {CallbackResponse} response
     */
    isTrulyOpeningTag: (match, response) => {
      const afterMatchIndex = match[0].length + match.index;
      const nextChar = match.input[afterMatchIndex];
      if (
        // HTML should not include another raw `<` inside a tag
        // nested type?
        // `<Array<Array<number>>`, etc.
        nextChar === "<" ||
        // the , gives away that this is not HTML
        // `<T, A extends keyof T, V>`
        nextChar === "," ||
        // the [ gives away that this is a type assertion, not HTML
        // `<string[]>`
        nextChar === "["
        ) {
        response.ignoreMatch();
        return;
      }

      // `<something>`
      // Quite possibly a tag, lets look for a matching closing tag...
      if (nextChar === ">") {
        // if we cannot find a matching closing tag, then we
        // will ignore it
        if (!hasClosingTag(match, { after: afterMatchIndex })) {
          response.ignoreMatch();
        }
      }

      // `<blah />` (self-closing)
      // handled by simpleSelfClosing rule

      let m;
      const afterMatch = match.input.substring(afterMatchIndex);

      // some more template typing stuff
      //  <T = any>(key?: string) => Modify<
      if ((m = afterMatch.match(/^\s*=/))) {
        response.ignoreMatch();
        return;
      }

      // `<From extends string>`
      // technically this could be HTML, but it smells like a type
      // NOTE: This is ugh, but added specifically for https://github.com/highlightjs/highlight.js/issues/3276
      if ((m = afterMatch.match(/^\s+extends\s+/))) {
        if (m.index === 0) {
          response.ignoreMatch();
          // eslint-disable-next-line no-useless-return
          return;
        }
      }
    }
  };
  const KEYWORDS$1 = {
    $pattern: IDENT_RE,
    keyword: KEYWORDS,
    literal: LITERALS,
    built_in: BUILT_INS,
    "variable.language": BUILT_IN_VARIABLES
  };

  // https://tc39.es/ecma262/#sec-literals-numeric-literals
  const decimalDigits = '[0-9](_?[0-9])*';
  const frac = `\\.(${decimalDigits})`;
  // DecimalIntegerLiteral, including Annex B NonOctalDecimalIntegerLiteral
  // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
  const decimalInteger = `0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*`;
  const NUMBER = {
    className: 'number',
    variants: [
      // DecimalLiteral
      { begin: `(\\b(${decimalInteger})((${frac})|\\.)?|(${frac}))` +
        `[eE][+-]?(${decimalDigits})\\b` },
      { begin: `\\b(${decimalInteger})\\b((${frac})\\b|\\.)?|(${frac})\\b` },

      // DecimalBigIntegerLiteral
      { begin: `\\b(0|[1-9](_?[0-9])*)n\\b` },

      // NonDecimalIntegerLiteral
      { begin: "\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b" },
      { begin: "\\b0[bB][0-1](_?[0-1])*n?\\b" },
      { begin: "\\b0[oO][0-7](_?[0-7])*n?\\b" },

      // LegacyOctalIntegerLiteral (does not include underscore separators)
      // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
      { begin: "\\b0[0-7]+n?\\b" },
    ],
    relevance: 0
  };

  const SUBST = {
    className: 'subst',
    begin: '\\$\\{',
    end: '\\}',
    keywords: KEYWORDS$1,
    contains: [] // defined later
  };
  const HTML_TEMPLATE = {
    begin: '\.?html`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'xml'
    }
  };
  const CSS_TEMPLATE = {
    begin: '\.?css`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'css'
    }
  };
  const GRAPHQL_TEMPLATE = {
    begin: '\.?gql`',
    end: '',
    starts: {
      end: '`',
      returnEnd: false,
      contains: [
        hljs.BACKSLASH_ESCAPE,
        SUBST
      ],
      subLanguage: 'graphql'
    }
  };
  const TEMPLATE_STRING = {
    className: 'string',
    begin: '`',
    end: '`',
    contains: [
      hljs.BACKSLASH_ESCAPE,
      SUBST
    ]
  };
  const JSDOC_COMMENT = hljs.COMMENT(
    /\/\*\*(?!\/)/,
    '\\*/',
    {
      relevance: 0,
      contains: [
        {
          begin: '(?=@[A-Za-z]+)',
          relevance: 0,
          contains: [
            {
              className: 'doctag',
              begin: '@[A-Za-z]+'
            },
            {
              className: 'type',
              begin: '\\{',
              end: '\\}',
              excludeEnd: true,
              excludeBegin: true,
              relevance: 0
            },
            {
              className: 'variable',
              begin: IDENT_RE$1 + '(?=\\s*(-)|$)',
              endsParent: true,
              relevance: 0
            },
            // eat spaces (not newlines) so we can find
            // types or variables
            {
              begin: /(?=[^\n])\s/,
              relevance: 0
            }
          ]
        }
      ]
    }
  );
  const COMMENT = {
    className: "comment",
    variants: [
      JSDOC_COMMENT,
      hljs.C_BLOCK_COMMENT_MODE,
      hljs.C_LINE_COMMENT_MODE
    ]
  };
  const VALUE_START_RE = '(' + hljs.RE_STARTERS_RE + '|\\b(case|return|throw)\\b)\\s*';
  const SUBST_INTERNALS = [
    hljs.APOS_STRING_MODE,
    hljs.QUOTE_STRING_MODE,
    HTML_TEMPLATE,
    CSS_TEMPLATE,
    GRAPHQL_TEMPLATE,
    TEMPLATE_STRING,
    // Skip numbers when they are part of a variable name
    { match: /\$\d+/ },
    NUMBER,
    // This is intentional:
    // See https://github.com/highlightjs/highlight.js/issues/3288
    // hljs.REGEXP_MODE
  ];
  SUBST.contains = SUBST_INTERNALS
    .concat({
      // we need to pair up {} inside our subst to prevent
      // it from ending too early by matching another }
      begin: /\{/,
      end: /\}/,
      keywords: KEYWORDS$1,
      contains: [
        "self",
        COMMENT,
        { match: /\+\+|--/, skip: true }, // a slash after a postfix operator is division
        { // A regexp in value position can itself contain // or /*.
          begin: regex.concat(VALUE_START_RE, /(?=\/)/),
          end: /(?=\S)/,
          keywords: 'return throw case',
          contains: [COMMENT, hljs.inherit(hljs.REGEXP_MODE, { endsParent: true })]
        }
      ].concat(SUBST_INTERNALS)
    });
  const SUBST_AND_COMMENTS = [].concat(COMMENT, SUBST.contains);
  const PARAMS_CONTAINS = SUBST_AND_COMMENTS.concat([
    // eat recursive parens in sub expressions
    {
      begin: /(\s*)\(/,
      end: /\)/,
      keywords: KEYWORDS$1,
      contains: ["self"].concat(SUBST_AND_COMMENTS)
    }
  ]);
  const PARAMS = {
    className: 'params',
    // convert this to negative lookbehind in v12
    begin: /(\s*)\(/, // to match the parms with
    end: /\)/,
    excludeBegin: true,
    excludeEnd: true,
    keywords: KEYWORDS$1,
    contains: PARAMS_CONTAINS
  };

  // ES6 classes
  const CLASS_OR_EXTENDS = {
    variants: [
      // class Car extends vehicle
      {
        match: [
          /class/,
          /\s+/,
          IDENT_RE$1,
          /\s+/,
          /extends/,
          /\s+/,
          regex.concat(IDENT_RE$1, "(", regex.concat(/\./, IDENT_RE$1), ")*")
        ],
        scope: {
          1: "keyword",
          3: "title.class",
          5: "keyword",
          7: "title.class.inherited"
        }
      },
      // class Car
      {
        match: [
          /class/,
          /\s+/,
          IDENT_RE$1
        ],
        scope: {
          1: "keyword",
          3: "title.class"
        }
      },

    ]
  };

  const CLASS_REFERENCE = {
    relevance: 0,
    match:
    regex.either(
      // Hard coded exceptions
      /\bJSON/,
      // Float32Array, OutT, Si18n
      /\b[A-Z][a-z]+([A-Z][a-z]*|\d[a-z]+|\d)*/,
      // CSSFactory, CSSFactoryT
      /\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,
      // FPs, FPsT
      /\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/,
      // P
      // single letters are not highlighted
      // BLAH
      // this will be flagged as a UPPER_CASE_CONSTANT instead
    ),
    scope: "title.class",
    keywords: {
      _: [
        // se we still get relevance credit for JS library classes
        ...TYPES,
        ...ERROR_TYPES
      ]
    }
  };

  const USE_STRICT = {
    label: "use_strict",
    scope: 'meta',
    relevance: 10,
    // whitespace on the directive's own line only, never across a line break (#4582)
    match: /^[^\S\r\n\u2028\u2029]*['"]use (strict|asm)['"]/
  };

  const FUNCTION_DEFINITION = {
    variants: [
      {
        match: [
          /function/,
          /\s+/,
          IDENT_RE$1,
          /(?=\s*\()/
        ]
      },
      // anonymous function
      {
        match: [
          /function/,
          /\s*(?=\()/
        ]
      }
    ],
    className: {
      1: "keyword",
      3: "title.function"
    },
    label: "func.def",
    contains: [ PARAMS ],
    illegal: /%/
  };

  const UPPER_CASE_CONSTANT = {
    relevance: 0,
    match: /\b[A-Z][A-Z_0-9]+\b/,
    className: "variable.constant"
  };

  function noneOf(list) {
    return regex.concat("(?!", list.join("|"), ")");
  }

  const FUNCTION_CALL = {
    match: regex.concat(
      /\b/,
      noneOf([
        ...BUILT_IN_GLOBALS,
        "super",
        "import",
        "await",
      ].map(x => `${x}\\s*\\(`)),
      IDENT_RE$1, regex.lookahead(/\s*\(/)),
    className: "title.function",
    relevance: 0
  };

  const PROPERTY_ACCESS = {
    begin: regex.concat(/\./, regex.lookahead(
      regex.concat(IDENT_RE$1, /(?![0-9A-Za-z$_(])/)
    )),
    end: IDENT_RE$1,
    excludeBegin: true,
    keywords: "prototype",
    className: "property",
    relevance: 0
  };

  const GETTER_OR_SETTER = {
    match: [
      /get|set/,
      /\s+/,
      IDENT_RE$1,
      /(?=\()/
    ],
    className: {
      1: "keyword",
      3: "title.function"
    },
    contains: [
      { // eat to avoid empty params
        begin: /\(\)/
      },
      PARAMS
    ]
  };

  const FUNC_LEAD_IN_RE = '(\\(' +
    '[^()]*(\\(' +
    '[^()]*(\\(' +
    '[^()]*' +
    '\\)[^()]*)*' +
    '\\)[^()]*)*' +
    '\\)|' + hljs.UNDERSCORE_IDENT_RE + ')\\s*=>';

  const FUNCTION_VARIABLE = {
    match: [
      /const|var|let/, /\s+/,
      IDENT_RE$1, /\s*/,
      /=\s*/,
      /(async\s*)?/, // async is optional
      regex.lookahead(FUNC_LEAD_IN_RE)
    ],
    keywords: "async",
    className: {
      1: "keyword",
      3: "title.function"
    },
    contains: [
      PARAMS
    ]
  };

  return {
    name: 'JavaScript',
    aliases: ['js', 'jsx', 'mjs', 'cjs'],
    keywords: KEYWORDS$1,
    // this will be extended by TypeScript
    exports: { PARAMS_CONTAINS, CLASS_REFERENCE, TEMPLATE_STRING },
    illegal: /#(?![$_A-Za-z])/,
    contains: [
      hljs.SHEBANG({
        label: "shebang",
        binary: "node",
        relevance: 5
      }),
      USE_STRICT,
      hljs.APOS_STRING_MODE,
      hljs.QUOTE_STRING_MODE,
      HTML_TEMPLATE,
      CSS_TEMPLATE,
      GRAPHQL_TEMPLATE,
      TEMPLATE_STRING,
      COMMENT,
      // Skip numbers when they are part of a variable name
      { match: /\$\d+/ },
      NUMBER,
      CLASS_REFERENCE,
      {
        scope: 'attr',
        match: IDENT_RE$1 + regex.lookahead(':'),
        relevance: 0
      },
      FUNCTION_VARIABLE,
      { // "value" container
        begin: VALUE_START_RE,
        keywords: 'return throw case',
        relevance: 0,
        contains: [
          COMMENT,
          hljs.REGEXP_MODE,
          {
            className: 'function',
            // we have to count the parens to make sure we actually have the
            // correct bounding ( ) before the =>.  There could be any number of
            // sub-expressions inside also surrounded by parens.
            begin: FUNC_LEAD_IN_RE,
            returnBegin: true,
            end: '\\s*=>',
            contains: [
              {
                className: 'params',
                variants: [
                  {
                    begin: hljs.UNDERSCORE_IDENT_RE,
                    relevance: 0
                  },
                  {
                    className: null,
                    begin: /\(\s*\)/,
                    skip: true
                  },
                  {
                    begin: /(\s*)\(/,
                    end: /\)/,
                    excludeBegin: true,
                    excludeEnd: true,
                    keywords: KEYWORDS$1,
                    contains: PARAMS_CONTAINS
                  }
                ]
              }
            ]
          },
          { // could be a comma delimited list of params to a function call
            begin: /,/,
            relevance: 0
          },
          {
            match: /\s+/,
            relevance: 0
          },
          { // JSX
            variants: [
              { begin: FRAGMENT.begin, end: FRAGMENT.end },
              { match: XML_SELF_CLOSING },
              {
                begin: XML_TAG.begin,
                // we carefully check the opening tag to see if it truly
                // is a tag and not a false positive
                'on:begin': XML_TAG.isTrulyOpeningTag,
                end: XML_TAG.end
              }
            ],
            subLanguage: 'xml',
            contains: [
              {
                begin: XML_TAG.begin,
                end: XML_TAG.end,
                skip: true,
                contains: ['self']
              }
            ]
          }
        ],
      },
      FUNCTION_DEFINITION,
      {
        // prevent this from getting swallowed up by function
        // since they appear "function like"
        beginKeywords: "while if switch catch for"
      },
      {
        // we have to count the parens to make sure we actually have the correct
        // bounding ( ).  There could be any number of sub-expressions inside
        // also surrounded by parens.
        begin: '\\b(?!function)' + hljs.UNDERSCORE_IDENT_RE +
          '\\(' + // first parens
          '[^()]*(\\(' +
            '[^()]*(\\(' +
              '[^()]*' +
            '\\)[^()]*)*' +
          '\\)[^()]*)*' +
          '\\)\\s*\\{', // end parens
        returnBegin:true,
        label: "func.def",
        contains: [
          PARAMS,
          hljs.inherit(hljs.TITLE_MODE, { begin: IDENT_RE$1, className: "title.function" })
        ]
      },
      // catch ... so it won't trigger the property rule below
      {
        match: /\.\.\./,
        relevance: 0
      },
      PROPERTY_ACCESS,
      // hack: prevents detection of keywords in some circumstances
      // .keyword()
      // $keyword = x
      {
        match: '\\$' + IDENT_RE$1,
        relevance: 0
      },
      {
        match: [ /\bconstructor(?=\s*\()/ ],
        className: { 1: "title.function" },
        contains: [ PARAMS ]
      },
      FUNCTION_CALL,
      UPPER_CASE_CONSTANT,
      CLASS_OR_EXTENDS,
      GETTER_OR_SETTER,
      {
        match: /\$[(.]/ // relevance booster for a pattern common to JS libs: `$(something)` and `$.something`
      }
    ]
  };
}

/*
Language: TypeScript
Author: Panu Horsmalahti <panu.horsmalahti@iki.fi>
Contributors: Ike Ku <dempfi@yahoo.com>
Description: TypeScript is a strict superset of JavaScript
Website: https://www.typescriptlang.org
Category: common, scripting
*/


/** @type LanguageFn */
function typescript(hljs) {
  const regex = hljs.regex;
  const tsLanguage = javascript(hljs);

  const IDENT_RE$1 = IDENT_RE;
  const TYPES = [
    "any",
    "void",
    "number",
    "boolean",
    "string",
    "object",
    "never",
    "symbol",
    "bigint",
    "unknown"
  ];
  const NAMESPACE = {
    begin: [
      /namespace/,
      /\s+/,
      hljs.IDENT_RE
    ],
    beginScope: {
      1: "keyword",
      3: "title.class"
    }
  };
  const INTERFACE = {
    beginKeywords: 'interface',
    end: /\{/,
    excludeEnd: true,
    keywords: {
      keyword: 'interface extends',
      built_in: TYPES
    },
    contains: [ tsLanguage.exports.CLASS_REFERENCE ]
  };
  const USE_STRICT = {
    scope: 'meta',
    relevance: 10,
    // whitespace on the directive's own line only, never across a line break (#4582)
    match: /^[^\S\r\n\u2028\u2029]*['"]use strict['"]/
  };
  const TS_SPECIFIC_KEYWORDS = [
    "type",
    // "namespace",
    "interface",
    "public",
    "private",
    "protected",
    "implements",
    "declare",
    "abstract",
    "readonly",
    "enum",
    "override",
    "satisfies"
  ];
  /*
    namespace is a TS keyword but it's fine to use it as a variable name too.
    const message = 'foo';
    const namespace = 'bar';
  */
  const KEYWORDS$1 = {
    $pattern: IDENT_RE,
    keyword: KEYWORDS.concat(TS_SPECIFIC_KEYWORDS),
    literal: LITERALS,
    built_in: BUILT_INS.concat(TYPES),
    "variable.language": BUILT_IN_VARIABLES
  };

  const DECORATOR = {
    className: 'meta',
    begin: '@' + IDENT_RE$1,
  };

  const swapMode = (mode, label, replacement) => {
    const indx = mode.contains.findIndex(m => m.label === label);
    if (indx === -1) { throw new Error("can not find mode to replace"); }

    mode.contains.splice(indx, 1, replacement);
  };


  // this should update anywhere keywords is used since
  // it will be the same actual JS object
  Object.assign(tsLanguage.keywords, KEYWORDS$1);

  tsLanguage.exports.PARAMS_CONTAINS.push(DECORATOR);

  // highlight the function params
  const ATTRIBUTE_HIGHLIGHT = tsLanguage.contains.find(c => c.scope === "attr");

  // take default attr rule and extend it to support optionals
  const OPTIONAL_KEY_OR_ARGUMENT = Object.assign({},
    ATTRIBUTE_HIGHLIGHT,
    { match: regex.concat(IDENT_RE$1, regex.lookahead(/\s*\?:/)) }
  );
  tsLanguage.exports.PARAMS_CONTAINS.push([
    tsLanguage.exports.CLASS_REFERENCE, // class reference for highlighting the params types
    ATTRIBUTE_HIGHLIGHT, // highlight the params key
    OPTIONAL_KEY_OR_ARGUMENT, // Added for optional property assignment highlighting
  ]);

  // Add the optional property assignment highlighting for objects or classes
  tsLanguage.contains = tsLanguage.contains.concat([
    DECORATOR,
    NAMESPACE,
    INTERFACE,
    OPTIONAL_KEY_OR_ARGUMENT, // Added for optional property assignment highlighting
  ]);

  // TS gets a simpler shebang rule than JS
  swapMode(tsLanguage, "shebang", hljs.SHEBANG());
  // JS use strict rule purposely excludes `asm` which makes no sense
  swapMode(tsLanguage, "use_strict", USE_STRICT);

  const functionDeclaration = tsLanguage.contains.find(m => m.label === "func.def");
  functionDeclaration.relevance = 0; // () => {} is more typical in TypeScript

  // function identity<T>(arg: T): T {}
  // the type parameters sit between the name and the params, so the JS
  // rule (which expects `(` right after the name) does not match
  const TYPE_PARAMETERS = {
    begin: /</,
    end: />/,
    keywords: KEYWORDS$1,
    contains: [
      // `=>` inside a function type must not close the list
      { match: /=>/ },
      // nor a `>` inside a string literal type
      hljs.APOS_STRING_MODE,
      hljs.QUOTE_STRING_MODE,
      tsLanguage.exports.TEMPLATE_STRING,
      tsLanguage.exports.CLASS_REFERENCE,
      'self'
    ]
  };
  functionDeclaration.variants.unshift({
    match: [
      /function/,
      /\s+/,
      IDENT_RE$1,
      /(?=\s*<)/
    ]
  });
  functionDeclaration.contains.unshift(TYPE_PARAMETERS);

  Object.assign(tsLanguage, {
    name: 'TypeScript',
    aliases: [
      'ts',
      'tsx',
      'mts',
      'cts'
    ]
  });

  return tsLanguage;
}const EXTENDED_NUMBER_RE = '([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity'; // 0x..., 0..., decimal, float

const EXTENDED_NUMBER_MODE = {
  scope: 'number',
  match: EXTENDED_NUMBER_RE,
  relevance: 0
};

/*
Language: JSON
Description: JSON (JavaScript Object Notation) is a lightweight data-interchange format.
Websites: http://www.json.org, https://www.json5.org
Category: common, protocols, web
*/


function json(hljs) {
  const ATTRIBUTE = {
    className: 'attr',
    begin: /(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,
    relevance: 1.01
  };
  const PUNCTUATION = {
    match: /[{}[\],:]/,
    className: "punctuation",
    relevance: 0
  };
  const LITERALS = [
    "true",
    "false",
    "null"
  ];
  // NOTE: normally we would rely on `keywords` for this but using a mode here allows us
  // - to use the very tight `illegal: \S` rule later to flag any other character
  // - as illegal indicating that despite looking like JSON we do not truly have
  // - JSON and thus improve false-positively greatly since JSON will try and claim
  // - all sorts of JSON looking stuff
  const LITERALS_MODE = {
    scope: "literal",
    beginKeywords: LITERALS.join(" "),
  };

  return {
    name: 'JSON',
    aliases: ['jsonc', 'json5'],
    keywords:{
      literal: LITERALS,
    },
    contains: [
      ATTRIBUTE,
      PUNCTUATION,
      hljs.APOS_STRING_MODE,
      hljs.QUOTE_STRING_MODE,
      LITERALS_MODE,
      EXTENDED_NUMBER_MODE,
      hljs.C_LINE_COMMENT_MODE,
      hljs.C_BLOCK_COMMENT_MODE
    ],
    illegal: '\\S'
  };
}/*
Language: Bash
Author: vah <vahtenberg@gmail.com>
Contributrors: Benjamin Pannell <contact@sierrasoftworks.com>
Website: https://www.gnu.org/software/bash/
Category: common, scripting
*/

/** @type LanguageFn */
function bash(hljs) {
  const regex = hljs.regex;
  const VAR = {};
  const BRACED_VAR = {
    begin: /\$\{/,
    end: /\}/,
    contains: [
      "self",
      {
        begin: /:-/,
        contains: [ VAR ]
      } // default values
    ]
  };
  Object.assign(VAR, {
    className: 'variable',
    variants: [
      { begin: regex.concat(/\$[\w\d#@][\w\d_]*/,
        // negative look-ahead tries to avoid matching patterns that are not
        // Perl at all like $ident$, @ident@, etc.
        `(?![\\w\\d])(?![$])`) },
      BRACED_VAR
    ]
  });

  const SUBST = {
    className: 'subst',
    begin: /\$\(/,
    end: /\)/,
    contains: [ hljs.BACKSLASH_ESCAPE ]
  };
  // a comment begins at the start of a line or after whitespace,
  // `foo#bar` (as in `nix run nixpkgs#btop`) is not a comment
  function COMMENT_BOUNDARY_CALLBACK(match, response) {
    if (match.index === 0) {
      return;
    }

    const charBeforeMatch = match.input[match.index - 1];
    if (/\s/.test(charBeforeMatch)) {
      return;
    }

    response.ignoreMatch();
  }

  // note: we can not use an array `match` + `scope: {}` here as that
  // would silently drop the `contains` of COMMENT() (ie. doctags)
  const COMMENT = hljs.inherit(
    hljs.COMMENT(/#/, /$/),
    { 'on:begin': COMMENT_BOUNDARY_CALLBACK }
  );
  const HERE_DOC = {
    begin: /<<-?\s*(?=\w+)/,
    starts: { contains: [
      hljs.END_SAME_AS_BEGIN({
        begin: /(\w+)/,
        end: /(\w+)/,
        className: 'string'
      })
    ] }
  };
  const QUOTE_STRING = {
    className: 'string',
    begin: /"/,
    end: /"/,
    contains: [
      hljs.BACKSLASH_ESCAPE,
      VAR,
      SUBST
    ]
  };
  SUBST.contains.push(QUOTE_STRING);
  const ESCAPED_QUOTE = {
    match: /\\"/
  };
  const APOS_STRING = {
    className: 'string',
    begin: /'/,
    end: /'/
  };
  const ESCAPED_APOS = {
    match: /\\'/
  };
  const ARITHMETIC = {
    begin: /\$?\(\(/,
    end: /\)\)/,
    contains: [
      {
        begin: /\d+#[0-9a-f]+/,
        className: "number"
      },
      hljs.NUMBER_MODE,
      VAR
    ]
  };
  const SH_LIKE_SHELLS = [
    "fish",
    "bash",
    "zsh",
    "sh",
    "csh",
    "ksh",
    "tcsh",
    "dash",
    "scsh",
  ];
  const KNOWN_SHEBANG = hljs.SHEBANG({
    binary: `(${SH_LIKE_SHELLS.join("|")})`,
    relevance: 10
  });
  const FUNCTION = {
    scope: 'function',
    begin: /\b\w+\s*\(\s*\)\s*\{/,
    returnBegin: true,
    contains: [ hljs.inherit(hljs.TITLE_MODE, { begin: /\w+/ }) ],
    relevance: 0
  };

  const BASH_ARGUMENTS = {
    match: [ /\s/, /-{1,2}[\w-]+/ ],
    scope: { 2: "attr" }
  };

  const KEYWORDS = [
    "if",
    "then",
    "else",
    "elif",
    "fi",
    "time",
    "for",
    "while",
    "until",
    "in",
    "do",
    "done",
    "case",
    "esac",
    "coproc",
    "function",
    "select"
  ];

  const LITERALS = [
    "true",
    "false"
  ];

  // to consume paths to prevent keyword matches inside them
  const PATH_MODE = { match: /(\/[a-z._-]+)+/ };

  // http://www.gnu.org/software/bash/manual/html_node/Shell-Builtin-Commands.html
  const SHELL_BUILT_INS = [
    "break",
    "cd",
    "continue",
    "eval",
    "exec",
    "exit",
    "export",
    "getopts",
    "hash",
    "pwd",
    "readonly",
    "return",
    "shift",
    "test",
    "times",
    "trap",
    "umask",
    "unset"
  ];

  const BASH_BUILT_INS = [
    "alias",
    "bind",
    "builtin",
    "caller",
    "command",
    "declare",
    "echo",
    "enable",
    "help",
    "let",
    "local",
    "logout",
    "mapfile",
    "printf",
    "read",
    "readarray",
    "source",
    "sudo",
    "type",
    "typeset",
    "ulimit",
    "unalias"
  ];

  const ZSH_BUILT_INS = [
    "autoload",
    "bg",
    "bindkey",
    "bye",
    "cap",
    "chdir",
    "clone",
    "comparguments",
    "compcall",
    "compctl",
    "compdescribe",
    "compfiles",
    "compgroups",
    "compquote",
    "comptags",
    "comptry",
    "compvalues",
    "dirs",
    "disable",
    "disown",
    "echotc",
    "echoti",
    "emulate",
    "fc",
    "fg",
    "float",
    "functions",
    "getcap",
    "getln",
    "history",
    "integer",
    "jobs",
    "kill",
    "limit",
    "log",
    "noglob",
    "popd",
    "print",
    "pushd",
    "pushln",
    "rehash",
    "sched",
    "setcap",
    "setopt",
    "stat",
    "suspend",
    "ttyctl",
    "unfunction",
    "unhash",
    "unlimit",
    "unsetopt",
    "vared",
    "wait",
    "whence",
    "where",
    "which",
    "zcompile",
    "zformat",
    "zftp",
    "zle",
    "zmodload",
    "zparseopts",
    "zprof",
    "zpty",
    "zregexparse",
    "zsocket",
    "zstyle",
    "ztcp"
  ];

  const GNU_CORE_UTILS = [
    "chcon",
    "chgrp",
    "chown",
    "chmod",
    "cp",
    "dd",
    "df",
    "dir",
    "dircolors",
    "ln",
    "ls",
    "mkdir",
    "mkfifo",
    "mknod",
    "mktemp",
    "mv",
    "realpath",
    "rm",
    "rmdir",
    "shred",
    "sync",
    "touch",
    "truncate",
    "vdir",
    "b2sum",
    "base32",
    "base64",
    "cat",
    "cksum",
    "comm",
    "csplit",
    "cut",
    "expand",
    "fmt",
    "fold",
    "head",
    "join",
    "md5sum",
    "nl",
    "numfmt",
    "od",
    "paste",
    "ptx",
    "pr",
    "sha1sum",
    "sha224sum",
    "sha256sum",
    "sha384sum",
    "sha512sum",
    "shuf",
    "sort",
    "split",
    "sum",
    "tac",
    "tail",
    "tr",
    "tsort",
    "unexpand",
    "uniq",
    "wc",
    "arch",
    "basename",
    "chroot",
    "date",
    "dirname",
    "du",
    "echo",
    "env",
    "expr",
    "factor",
    // "false", // keyword literal already
    "groups",
    "hostid",
    "id",
    "link",
    "logname",
    "nice",
    "nohup",
    "nproc",
    "pathchk",
    "pinky",
    "printenv",
    "printf",
    "pwd",
    "readlink",
    "runcon",
    "seq",
    "sleep",
    "stat",
    "stdbuf",
    "stty",
    "tee",
    "test",
    "timeout",
    // "true", // keyword literal already
    "tty",
    "uname",
    "unlink",
    "uptime",
    "users",
    "who",
    "whoami",
    "yes"
  ];

  return {
    name: 'Bash',
    aliases: [
      'sh',
      'zsh'
    ],
    keywords: {
      $pattern: /\b[a-z][a-z0-9._-]+\b/,
      keyword: KEYWORDS,
      literal: LITERALS,
      built_in: [
        ...SHELL_BUILT_INS,
        ...BASH_BUILT_INS,
        // Shell modifiers
        "set",
        "shopt",
        ...ZSH_BUILT_INS,
        ...GNU_CORE_UTILS
      ]
    },
    contains: [
      KNOWN_SHEBANG, // to catch known shells and boost relevancy
      hljs.SHEBANG(), // to catch unknown shells but still highlight the shebang
      FUNCTION,
      ARITHMETIC,
      COMMENT,
      BASH_ARGUMENTS,
      HERE_DOC,
      PATH_MODE,
      QUOTE_STRING,
      ESCAPED_QUOTE,
      APOS_STRING,
      ESCAPED_APOS,
      VAR
    ]
  };
}/*
Language: PowerShell
Description: PowerShell is a task-based command-line shell and scripting language built on .NET.
Author: David Mohundro <david@mohundro.com>
Contributors: Nicholas Blumhardt <nblumhardt@nblumhardt.com>, Victor Zhou <OiCMudkips@users.noreply.github.com>, Nicolas Le Gall <contact@nlegall.fr>
Website: https://docs.microsoft.com/en-us/powershell/
Category: scripting
*/

function powershell(hljs) {
  const TYPES = [
    "string",
    "char",
    "byte",
    "int",
    "long",
    "bool",
    "decimal",
    "single",
    "double",
    "DateTime",
    "xml",
    "array",
    "hashtable",
    "void"
  ];

  // https://docs.microsoft.com/en-us/powershell/scripting/developer/cmdlet/approved-verbs-for-windows-powershell-commands
  const VALID_VERBS =
    'Add|Clear|Close|Copy|Enter|Exit|Find|Format|Get|Hide|Join|Lock|'
    + 'Move|New|Open|Optimize|Pop|Push|Redo|Remove|Rename|Reset|Resize|'
    + 'Search|Select|Set|Show|Skip|Split|Step|Switch|Undo|Unlock|'
    + 'Watch|Backup|Checkpoint|Compare|Compress|Convert|ConvertFrom|'
    + 'ConvertTo|Dismount|Edit|Expand|Export|Group|Import|Initialize|'
    + 'Limit|Merge|Mount|Out|Publish|Restore|Save|Sync|Unpublish|Update|'
    + 'Approve|Assert|Build|Complete|Confirm|Deny|Deploy|Disable|Enable|Install|Invoke|'
    + 'Register|Request|Restart|Resume|Start|Stop|Submit|Suspend|Uninstall|'
    + 'Unregister|Wait|Debug|Measure|Ping|Repair|Resolve|Test|Trace|Connect|'
    + 'Disconnect|Read|Receive|Send|Write|Block|Grant|Protect|Revoke|Unblock|'
    + 'Unprotect|Use|ForEach|Sort|Tee|Where';

  const COMPARISON_OPERATORS =
    '-and|-as|-band|-bnot|-bor|-bxor|-casesensitive|-ccontains|-ceq|-cge|-cgt|'
    + '-cle|-clike|-clt|-cmatch|-cne|-cnotcontains|-cnotlike|-cnotmatch|-contains|'
    + '-creplace|-csplit|-eq|-exact|-f|-file|-ge|-gt|-icontains|-ieq|-ige|-igt|'
    + '-ile|-ilike|-ilt|-imatch|-in|-ine|-inotcontains|-inotlike|-inotmatch|'
    + '-ireplace|-is|-isnot|-isplit|-join|-le|-like|-lt|-match|-ne|-not|'
    + '-notcontains|-notin|-notlike|-notmatch|-or|-regex|-replace|-shl|-shr|'
    + '-split|-wildcard|-xor';

  const KEYWORDS = {
    $pattern: /-?[A-z\.\-]+\b/,
    keyword:
      'if else foreach return do while until elseif begin for trap data dynamicparam '
      + 'end break throw param continue finally in switch exit filter try process catch '
      + 'hidden static parameter',
    // "echo" relevance has been set to 0 to avoid auto-detect conflicts with shell transcripts
    built_in:
      'ac asnp cat cd CFS chdir clc clear clhy cli clp cls clv cnsn compare copy cp '
      + 'cpi cpp curl cvpa dbp del diff dir dnsn ebp echo|0 epal epcsv epsn erase etsn exsn fc fhx '
      + 'fl ft fw gal gbp gc gcb gci gcm gcs gdr gerr ghy gi gin gjb gl gm gmo gp gps gpv group '
      + 'gsn gsnp gsv gtz gu gv gwmi h history icm iex ihy ii ipal ipcsv ipmo ipsn irm ise iwmi '
      + 'iwr kill lp ls man md measure mi mount move mp mv nal ndr ni nmo npssc nsn nv ogv oh '
      + 'popd ps pushd pwd r rbp rcjb rcsn rd rdr ren ri rjb rm rmdir rmo rni rnp rp rsn rsnp '
      + 'rujb rv rvpa rwmi sajb sal saps sasv sbp sc scb select set shcm si sl sleep sls sort sp '
      + 'spjb spps spsv start stz sujb sv swmi tee trcm type wget where wjb write'
    // TODO: 'validate[A-Z]+' can't work in keywords
  };

  const TITLE_NAME_RE = /\w[\w\d]*((-)[\w\d]+)*/;

  const BACKTICK_ESCAPE = {
    begin: '`[\\s\\S]',
    relevance: 0
  };

  const VAR = {
    className: 'variable',
    variants: [
      { begin: /\$\B/ },
      {
        className: 'keyword',
        begin: /\$this/
      },
      { begin: /\$[\w\d][\w\d_:]*/ }
    ]
  };

  const LITERAL = {
    className: 'literal',
    begin: /\$(null|true|false)\b/
  };

  const QUOTE_STRING = {
    className: "string",
    variants: [
      {
        begin: /"/,
        end: /"/
      },
      {
        begin: /@"/,
        end: /^"@/
      }
    ],
    contains: [
      BACKTICK_ESCAPE,
      VAR,
      {
        className: 'variable',
        begin: /\$[A-z]/,
        end: /[^A-z]/
      }
    ]
  };

  const APOS_STRING = {
    className: 'string',
    variants: [
      {
        begin: /'/,
        end: /'/
      },
      {
        begin: /@'/,
        end: /^'@/
      }
    ]
  };

  const PS_HELPTAGS = {
    className: "doctag",
    variants: [
      /* no paramater help tags */
      { begin: /\.(synopsis|description|example|inputs|outputs|notes|link|component|role|functionality)/ },
      /* one parameter help tags */
      { begin: /\.(parameter|forwardhelptargetname|forwardhelpcategory|remotehelprunspace|externalhelp)\s+\S+/ }
    ]
  };

  const PS_COMMENT = hljs.inherit(
    hljs.COMMENT(null, null),
    {
      variants: [
        /* single-line comment */
        {
          begin: /#/,
          end: /$/
        },
        /* multi-line comment */
        {
          begin: /<#/,
          end: /#>/
        }
      ],
      contains: [ PS_HELPTAGS ]
    }
  );

  const CMDLETS = {
    className: 'built_in',
    variants: [ { begin: '('.concat(VALID_VERBS, ')+(-)[\\w\\d]+') } ]
  };

  const PS_CLASS = {
    className: 'class',
    beginKeywords: 'class enum',
    end: /\s*[{]/,
    excludeEnd: true,
    relevance: 0,
    contains: [ hljs.TITLE_MODE ]
  };

  const PS_FUNCTION = {
    className: 'function',
    begin: /function\s+/,
    end: /\s*\{|$/,
    excludeEnd: true,
    returnBegin: true,
    relevance: 0,
    contains: [
      {
        begin: "function",
        relevance: 0,
        className: "keyword"
      },
      {
        className: "title",
        begin: TITLE_NAME_RE,
        relevance: 0
      },
      {
        begin: /\(/,
        end: /\)/,
        className: "params",
        relevance: 0,
        contains: [ VAR ]
      }
      // CMDLETS
    ]
  };

  // Using statment, plus type, plus assembly name.
  const PS_USING = {
    begin: /using\s/,
    end: /$/,
    returnBegin: true,
    contains: [
      QUOTE_STRING,
      APOS_STRING,
      {
        className: 'keyword',
        begin: /(using|assembly|command|module|namespace|type)/
      }
    ]
  };

  // Comperison operators & function named parameters.
  const PS_ARGUMENTS = { variants: [
    // PS literals are pretty verbose so it's a good idea to accent them a bit.
    {
      className: 'operator',
      begin: '('.concat(COMPARISON_OPERATORS, ')\\b')
    },
    {
      className: 'literal',
      begin: /(-){1,2}[\w\d-]+/,
      relevance: 0
    }
  ] };

  const HASH_SIGNS = {
    className: 'selector-tag',
    begin: /@\B/,
    relevance: 0
  };

  // Balanced [...] return type, up to 2 levels of generic/array nesting.
  // `+` is the .NET nested-type separator (Environment+SpecialFolder) and is
  // not a bracket, so it stays in the atom class.
  // e.g. [void], [int[]], [Dictionary[string, List[int]]], [System.Environment+SpecialFolder]
  const TYPE_ATOM = /[\w., \t+]/;
  const TYPE_INNER = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(TYPE_ATOM), /\]/);
  const TYPE_NESTED = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(hljs.regex.either(TYPE_ATOM, TYPE_INNER)), /\]/);
  const RETURN_TYPE = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(hljs.regex.either(TYPE_ATOM, TYPE_NESTED)), /\]/);

  // It's a very general rule so I'll narrow it a bit with some strict boundaries
  // to avoid any possible false-positive collisions!
  const PS_METHODS = {
    scope: 'function',
    begin: hljs.regex.concat(RETURN_TYPE, /\s*\w+ ?\(/),
    end: /$/,
    returnBegin: true,
    contains: [
      {
        className: 'keyword',
        begin: '('.concat(
          KEYWORDS.keyword.toString().replace(/\s/g, '|'
          ), ')\\b'),
        endsParent: true,
        relevance: 0
      },
      hljs.inherit(hljs.TITLE_MODE, { endsParent: true })
    ]
  };

  const GENTLEMANS_SET = [
    // STATIC_MEMBER,
    PS_METHODS,
    PS_COMMENT,
    BACKTICK_ESCAPE,
    hljs.NUMBER_MODE,
    QUOTE_STRING,
    APOS_STRING,
    // PS_NEW_OBJECT_TYPE,
    CMDLETS,
    VAR,
    LITERAL,
    HASH_SIGNS
  ];

  const PS_TYPE = {
    begin: /\[/,
    end: /\]/,
    excludeBegin: true,
    excludeEnd: true,
    relevance: 0,
    contains: [].concat(
      'self',
      GENTLEMANS_SET,
      {
        begin: "(" + TYPES.join("|") + ")",
        className: "built_in",
        relevance: 0
      },
      {
        className: 'type',
        begin: /[\.\w\d]+/,
        relevance: 0
      }
    )
  };

  PS_METHODS.contains.unshift(PS_TYPE);

  return {
    name: 'PowerShell',
    aliases: [
      "pwsh",
      "ps",
      "ps1"
    ],
    case_insensitive: true,
    keywords: KEYWORDS,
    contains: GENTLEMANS_SET.concat(
      PS_CLASS,
      PS_FUNCTION,
      PS_USING,
      PS_ARGUMENTS,
      PS_TYPE
    )
  };
}/*
Language: Python
Description: Python is an interpreted, object-oriented, high-level programming language with dynamic semantics.
Website: https://www.python.org
Category: common
*/

function python(hljs) {
  const regex = hljs.regex;
  const IDENT_RE = /[\p{XID_Start}_]\p{XID_Continue}*/u;
  const MODULE_PATH = regex.concat(IDENT_RE, '(?:', /[ \t]*\.[ \t]*/, IDENT_RE, ')*');
  const IMPORT_FROM = regex.concat(
    /[ \t]*/,
    regex.either(
      regex.concat(/(?:\.[ \t]*)*/, MODULE_PATH, /[ \t]+/),
      /(?:\.[ \t]*)+/
    ),
    /import\b/
  );
  const RESERVED_WORDS = [
    'and',
    'as',
    'assert',
    'async',
    'await',
    'break',
    'case',
    'class',
    'continue',
    'def',
    'del',
    'elif',
    'else',
    'except',
    'finally',
    'for',
    'from',
    'global',
    'if',
    'import',
    'in',
    'is',
    'lambda',
    'lazy',
    'match',
    'nonlocal|10',
    'not',
    'or',
    'pass',
    'raise',
    'return',
    'try',
    'while',
    'with',
    'yield'
  ];

  const BUILT_INS = [
    '__import__',
    'abs',
    'aiter',
    'all',
    'anext',
    'any',
    'ascii',
    'bin',
    'bool',
    'breakpoint',
    'bytearray',
    'bytes',
    'callable',
    'chr',
    'classmethod',
    'compile',
    'complex',
    'delattr',
    'dict',
    'dir',
    'divmod',
    'enumerate',
    'eval',
    'exec',
    'filter',
    'float',
    'format',
    'frozendict',
    'frozenset',
    'getattr',
    'globals',
    'hasattr',
    'hash',
    'help',
    'hex',
    'id',
    'input',
    'int',
    'isinstance',
    'issubclass',
    'iter',
    'len',
    'list',
    'locals',
    'map',
    'max',
    'memoryview',
    'min',
    'next',
    'object',
    'oct',
    'open',
    'ord',
    'pow',
    'print',
    'property',
    'range',
    'repr',
    'reversed',
    'round',
    'sentinel',
    'set',
    'setattr',
    'slice',
    'sorted',
    'staticmethod',
    'str',
    'sum',
    'super',
    'tuple',
    'type',
    'vars',
    'zip'
  ];

  const LITERALS = [
    '__debug__',
    'Ellipsis',
    'False',
    'None',
    'NotImplemented',
    'True'
  ];

  // https://docs.python.org/3/library/typing.html
  // TODO: Could these be supplemented by a CamelCase matcher in certain
  // contexts, leaving these remaining only for relevance hinting?
  const TYPES = [
    "Any",
    "Callable",
    "Coroutine",
    "Dict",
    "List",
    "Literal",
    "Generic",
    "Optional",
    "Sequence",
    "Set",
    "Tuple",
    "Type",
    "Union"
  ];

  const KEYWORDS = {
    $pattern: /[A-Za-z]\w+|__\w+__/,
    keyword: RESERVED_WORDS,
    built_in: BUILT_INS,
    literal: LITERALS,
    type: TYPES
  };

  const PROMPT = {
    variants: [
      {
        match: [/^[ \t]{0,40}/, />>> /],
        scope: { 2: 'meta' }
      },
      {
        match: /^\.\.\. /,
        scope: 'meta'
      }
    ]
  };

  const SUBST = {
    className: 'subst',
    begin: /\{/,
    end: /\}/,
    keywords: KEYWORDS,
    illegal: /#/
  };

  // format spec after ':' in a replacement field, may hold nested fields
  const FORMAT_SPEC = {
    begin: /:/,
    end: /(?=\})/,
    contains: []
  };

  // dict or set literal inside an expression, not a replacement field
  const BRACES = {
    begin: /\{/,
    end: /\}/,
    keywords: KEYWORDS,
    contains: []
  };

  // calls, grouping, slices, and subscripts. A ':' inside these is not a
  // format spec (walrus, lambda, slice).
  const PARENS = {
    begin: /\(/,
    end: /\)/,
    keywords: KEYWORDS,
    contains: []
  };
  const BRACKETS = {
    begin: /\[/,
    end: /\]/,
    keywords: KEYWORDS,
    contains: []
  };

  const LITERAL_BRACKET = {
    begin: /\{\{/,
    relevance: 0
  };

  // a backslash never escapes `{` in f-strings and t-strings: in `rf"\{x}"`
  // (or `f"\{x}"`) the brace still opens a replacement field
  const FSTRING_ESCAPE = {
    begin: /\\[^{]/
  };

  // `\N{NAME}` is a named Unicode escape, not a replacement field
  // (non-raw strings only)
  const NAMED_UNICODE_ESCAPE = {
    begin: /\\N\{[^{}\n]*\}/
  };

  const STRING = {
    className: 'string',
    contains: [ hljs.BACKSLASH_ESCAPE ],
    variants: [
      {
        begin: /([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,
        end: /'''/,
        contains: [
          hljs.BACKSLASH_ESCAPE,
          PROMPT
        ],
        relevance: 10
      },
      {
        begin: /([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,
        end: /"""/,
        contains: [
          hljs.BACKSLASH_ESCAPE,
          PROMPT
        ],
        relevance: 10
      },
      {
        begin: /[fFtT]'''/,
        end: /'''/,
        contains: [
          NAMED_UNICODE_ESCAPE,
          FSTRING_ESCAPE,
          PROMPT,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /[fFtT]"""/,
        end: /"""/,
        contains: [
          NAMED_UNICODE_ESCAPE,
          FSTRING_ESCAPE,
          PROMPT,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /([fFtT][rR]|[rR][fFtT])'''/,
        end: /'''/,
        contains: [
          FSTRING_ESCAPE,
          PROMPT,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /([fFtT][rR]|[rR][fFtT])"""/,
        end: /"""/,
        contains: [
          FSTRING_ESCAPE,
          PROMPT,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /([uU]|[rR])'/,
        end: /'/,
        relevance: 10
      },
      {
        begin: /([uU]|[rR])"/,
        end: /"/,
        relevance: 10
      },
      {
        begin: /([bB]|[bB][rR]|[rR][bB])'/,
        end: /'/
      },
      {
        begin: /([bB]|[bB][rR]|[rR][bB])"/,
        end: /"/
      },
      {
        begin: /[fFtT]'/,
        end: /'/,
        contains: [
          NAMED_UNICODE_ESCAPE,
          FSTRING_ESCAPE,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /[fFtT]"/,
        end: /"/,
        contains: [
          NAMED_UNICODE_ESCAPE,
          FSTRING_ESCAPE,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /([fFtT][rR]|[rR][fFtT])'/,
        end: /'/,
        contains: [
          FSTRING_ESCAPE,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      {
        begin: /([fFtT][rR]|[rR][fFtT])"/,
        end: /"/,
        contains: [
          FSTRING_ESCAPE,
          LITERAL_BRACKET,
          SUBST
        ]
      },
      hljs.APOS_STRING_MODE,
      hljs.QUOTE_STRING_MODE
    ]
  };

  // https://docs.python.org/3.9/reference/lexical_analysis.html#numeric-literals
  const digitpart = '[0-9](_?[0-9])*';
  const pointfloat = `(\\b(${digitpart}))?\\.(${digitpart})|\\b(${digitpart})\\.`;
  // Whitespace after a number (or any lexical token) is needed only if its absence
  // would change the tokenization
  // https://docs.python.org/3.9/reference/lexical_analysis.html#whitespace-between-tokens
  // We deviate slightly, requiring a word boundary or a keyword
  // to avoid accidentally recognizing *prefixes* (e.g., `0` in `0x41` or `08` or `0__1`)
  const lookahead = `\\b|${RESERVED_WORDS.join('|')}`;
  const NUMBER = {
    className: 'number',
    relevance: 0,
    variants: [
      // exponentfloat, pointfloat
      // https://docs.python.org/3.9/reference/lexical_analysis.html#floating-point-literals
      // optionally imaginary
      // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
      // Note: no leading \b because floats can start with a decimal point
      // and we don't want to mishandle e.g. `fn(.5)`,
      // no trailing \b for pointfloat because it can end with a decimal point
      // and we don't want to mishandle e.g. `0..hex()`; this should be safe
      // because both MUST contain a decimal point and so cannot be confused with
      // the interior part of an identifier
      {
        begin: `(\\b(${digitpart})|(${pointfloat}))[eE][+-]?(${digitpart})[jJ]?(?=${lookahead})`
      },
      {
        begin: `(${pointfloat})[jJ]?`
      },

      // decinteger, bininteger, octinteger, hexinteger
      // https://docs.python.org/3.9/reference/lexical_analysis.html#integer-literals
      // optionally "long" in Python 2
      // https://docs.python.org/2.7/reference/lexical_analysis.html#integer-and-long-integer-literals
      // decinteger is optionally imaginary
      // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
      {
        begin: `\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${lookahead})`
      },
      {
        begin: `\\b0[bB](_?[01])+[lL]?(?=${lookahead})`
      },
      {
        begin: `\\b0[oO](_?[0-7])+[lL]?(?=${lookahead})`
      },
      {
        begin: `\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${lookahead})`
      },

      // imagnumber (digitpart-based)
      // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
      {
        begin: `\\b(${digitpart})[jJ](?=${lookahead})`
      }
    ]
  };
  const COMMENT_TYPE = {
    className: "comment",
    begin: regex.lookahead(/# type:/),
    end: /$/,
    keywords: KEYWORDS,
    contains: [
      { // prevent keywords from coloring `type`
        begin: /# type:/
      },
      // comment within a datatype comment includes no keywords
      {
        begin: /#/,
        end: /\b\B/,
        endsWithParent: true
      }
    ]
  };
  const PARAMS = {
    className: 'params',
    variants: [
      // Exclude params in functions without params
      {
        className: "",
        begin: /\(\s*\)/,
        skip: true
      },
      {
        begin: /\(/,
        end: /\)/,
        excludeBegin: true,
        excludeEnd: true,
        keywords: KEYWORDS,
        contains: [
          'self',
          PROMPT,
          NUMBER,
          STRING,
          hljs.HASH_COMMENT_MODE
        ]
      }
    ]
  };
  FORMAT_SPEC.contains = [ SUBST, NUMBER ];
  PARENS.contains = [ 'self', BRACKETS, BRACES, STRING, NUMBER, PROMPT ];
  BRACKETS.contains = [ 'self', PARENS, BRACES, STRING, NUMBER, PROMPT ];
  BRACES.contains = [ 'self', PARENS, BRACKETS, STRING, NUMBER, PROMPT ];
  SUBST.contains = [
    FORMAT_SPEC,
    PARENS,
    BRACKETS,
    BRACES,
    STRING,
    NUMBER,
    PROMPT
  ];

  return {
    name: 'Python',
    aliases: [
      'py',
      'gyp',
      'ipython'
    ],
    unicodeRegex: true,
    keywords: KEYWORDS,
    illegal: /(<\/|\?)|=>/,
    contains: [
      PROMPT,
      NUMBER,
      {
        // very common convention
        scope: 'variable.language',
        match: /\bself\b/
      },
      {
        // eat "if" prior to string so that it won't accidentally be
        // labeled as an f-string
        beginKeywords: "if",
        relevance: 0
      },
      { match: /\bor\b/, scope: "keyword" },
      {
        // Only enter import mode for `from` followed by a module and `import`.
        // Leave `yield from` and `raise ... from` in expression mode.
        begin: regex.either(
          /\bimport\b/,
          regex.concat(/\bfrom\b/, regex.lookahead(IMPORT_FROM))
        ),
        end: /$/,
        keywords: "from import as",
        contains: [ hljs.HASH_COMMENT_MODE ]
      },
      {
        match: [
          /\./,
          IDENT_RE,
          /(?=\s*\()/
        ],
        scope: {
          2: "title.function.invoke"
        }
      },
      {
        match: [
          /\./,
          IDENT_RE,
          /(?!\s*[\(\[])/
        ],
        scope: {
          2: "property"
        }
      },
      STRING,
      COMMENT_TYPE,
      hljs.HASH_COMMENT_MODE,
      {
        match: [
          /\bdef/, /\s+/,
          IDENT_RE,
        ],
        scope: {
          1: "keyword",
          3: "title.function"
        },
        contains: [ PARAMS ]
      },
      {
        variants: [
          {
            match: [
              /\bclass/, /\s+/,
              IDENT_RE, /\s*/,
              /\(\s*/, IDENT_RE,/\s*\)/
            ],
          },
          {
            match: [
              /\bclass/, /\s+/,
              IDENT_RE
            ],
          }
        ],
        scope: {
          1: "keyword",
          3: "title.class",
          6: "title.class.inherited",
        }
      },
      {
        className: 'meta',
        begin: /^[\t ]*@/,
        end: /(?=#)|$/,
        contains: [
          NUMBER,
          PARAMS,
          STRING
        ]
      }
    ]
  };
}/**
 * A CSS escape sequence: a backslash followed either by up to six hex digits
 * (with an optional single trailing space) or by any one character that is not
 * a hex digit. Newlines cannot be escaped.
 *
 * The hex branches are kept disjoint so the sequence cannot be split more than
 * one way, which would let the surrounding quantifier backtrack exponentially.
 * A run of six digits is only taken when a seventh follows, since a hex escape
 * stops after six; every shorter run has to reach a non-hex character.
 *
 * https://www.w3.org/TR/css-syntax-3/#escaping
 */
const ESCAPE_RE = '\\\\(?:'
  // The first six hex digits of a longer run; the seventh belongs to the name.
  + '[\\da-fA-F]{6}(?=[\\da-fA-F])'
  // A complete run of one to six hex digits, optionally followed by one space.
  + '|[\\da-fA-F]{1,6}(?![\\da-fA-F]) ?'
  // A non-hex escape such as \:; CR and LF cannot follow the backslash.
  + '|[^\\da-fA-F\\r\\n]'
  + ')';

/**
 * Builds a selector name pattern that also accepts CSS escape sequences, so
 * that names such as `.dark\\:hover\\:bg-sky-500` are matched in one piece
 * instead of breaking apart at the backslash.
 *
 * @param {string} first character class the name may begin with
 * @param {string} rest character class the remaining characters may use
 */
const SELECTOR_IDENT_RE = (first, rest) =>
  '(?:' + first + '|' + ESCAPE_RE + ')(?:' + rest + '|' + ESCAPE_RE + ')*';

// Longest first. A shorter alternative wins if it is listed earlier (`s` before `svmin`).
const CSS_LENGTH_UNITS = [
  'svmin', 'svmax',
  'lvmin', 'lvmax',
  'dvmin', 'dvmax',
  'cqmin', 'cqmax',
  'vmin', 'vmax',
  'dpcm', 'dppx',
  'grad', 'turn',
  'svw', 'svh', 'svi', 'svb',
  'lvw', 'lvh', 'lvi', 'lvb',
  'dvw', 'dvh', 'dvi', 'dvb',
  'cqw', 'cqh', 'cqi', 'cqb',
  'rem', 'dpi', 'kHz',
  'deg', 'rad',
  'em', 'ex', 'ch',
  'vw', 'vh', 'vi', 'vb',
  'cm', 'mm', 'in', 'pt', 'pc', 'px',
  'Hz', 'ms',
  '%', 's'
];

const MODES = (hljs) => {
  const regex = hljs.regex;

  return {
    IMPORTANT: {
      scope: 'meta',
      begin: '!important'
    },
    BLOCK_COMMENT: hljs.C_BLOCK_COMMENT_MODE,
    HEXCOLOR: {
      scope: 'number',
      begin: /#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/
    },
    UNICODE_RANGE: {
      scope: 'number',
      begin: /\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/
    },
    FUNCTION_DISPATCH: {
      className: "built_in",
      begin: /[\w-]+(?=\()/
    },
    // url() and Less data-uri() take a quoted string or an unquoted URL token.
    // The name is scoped here so it is not eaten before FUNCTION_DISPATCH, and
    // the opening parenthesis is consumed but not scoped. Quoted arguments stay
    // real strings, including data-uri's two-string form. An unquoted token may
    // contain commas (data URLs). A comma does not start a token, so it stays
    // plain between data-uri's quoted arguments. The mode also ends at a newline
    // so a missing ')' cannot consume the next rule.
    URL_FUNCTION: {
      begin: [/\b(?:url|data-uri)\b/, /\(/],
      beginScope: { 1: 'built_in' },
      end: /\)|\n/,
      // A missing ')' must not scan into the next rule for a later parenthesis.
      endsWithParent: true,
      contains: [
        hljs.APOS_STRING_MODE,
        hljs.QUOTE_STRING_MODE,
        {
          scope: 'string',
          // Do not start on a brace; that belongs to the surrounding rule.
          begin: /[^)\s,'"{}]/,
          end: /(?=[)\s'"{}])/
        }
      ]
    },
    ATTRIBUTE_SELECTOR_MODE: {
      scope: 'selector-attr',
      begin: /\[/,
      end: /\]/,
      illegal: '$',
      contains: [
        hljs.APOS_STRING_MODE,
        hljs.QUOTE_STRING_MODE
      ]
    },
    CSS_NUMBER_MODE: {
      scope: 'number',
      begin: regex.concat(
        hljs.NUMBER_RE,
        regex.optional(regex.either(...CSS_LENGTH_UNITS))
      )
    },
    // Consume identifiers before CSS_NUMBER_MODE can split a digit after '-'.
    // preserve-3d / --gray-500 start at a letter; --3d starts at '--', before
    // the number rule can match the digit. Forward scan only: no lookbehind
    // (v11) and no callback. relevance 0 so idents do not affect autodetection.
    CSS_IDENTIFIER: {
      match: /[a-zA-Z_][a-zA-Z0-9_-]*|--[0-9][a-zA-Z0-9_-]*/,
      relevance: 0
    },
    CSS_VARIABLE: {
      // A dashed identifier can start with another hyphen or a digit after '--'.
      scope: "attr",
      match: /--[A-Za-z0-9_-]+/
    },
    // `from` / `to` keyframe selectors (scoped like CSS does it). Only a whole
    // word whose next token is `{`, `,`, end of line, or the start of a
    // comment. Comment rules already in the grammar consume the comment; do
    // not lex it here. Leave `to right`, `@for $i from 1 through 3`, and
    // `&-leave-to {}` alone.
    KEYFRAME_POSITION: {
      match: [
        /(?:^|[\s,{}])/,
        /(?:from|to)(?=\s*(?:\/\*|\/\/|[{,]|$))/
      ],
      scope: { 2: "selector-tag" }
    }
  };
};

const HTML_TAGS = [
  'a',
  'abbr',
  'address',
  'article',
  'aside',
  'audio',
  'b',
  'blockquote',
  'body',
  'button',
  'canvas',
  'caption',
  'cite',
  'code',
  'dd',
  'del',
  'details',
  'dfn',
  'div',
  'dl',
  'dt',
  'em',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'html',
  'i',
  'iframe',
  'img',
  'input',
  'ins',
  'kbd',
  'label',
  'legend',
  'li',
  'main',
  'mark',
  'menu',
  'nav',
  'object',
  'ol',
  'optgroup',
  'option',
  'p',
  'picture',
  'q',
  'quote',
  'samp',
  'section',
  'select',
  'source',
  'span',
  'strong',
  'summary',
  'sup',
  'table',
  'tbody',
  'td',
  'textarea',
  'tfoot',
  'th',
  'thead',
  'time',
  'tr',
  'ul',
  'var',
  'video'
];

const SVG_TAGS = [
  'defs',
  'g',
  'marker',
  'mask',
  'pattern',
  'svg',
  'switch',
  'symbol',
  'feBlend',
  'feColorMatrix',
  'feComponentTransfer',
  'feComposite',
  'feConvolveMatrix',
  'feDiffuseLighting',
  'feDisplacementMap',
  'feFlood',
  'feGaussianBlur',
  'feImage',
  'feMerge',
  'feMorphology',
  'feOffset',
  'feSpecularLighting',
  'feTile',
  'feTurbulence',
  'linearGradient',
  'radialGradient',
  'stop',
  'circle',
  'ellipse',
  'image',
  'line',
  'path',
  'polygon',
  'polyline',
  'rect',
  'text',
  'use',
  'textPath',
  'tspan',
  'foreignObject',
  'clipPath'
];

const TAGS = [
  ...HTML_TAGS,
  ...SVG_TAGS,
];

// Root and limit selectors live in the @scope prelude, not in a declaration.
const SCOPE_AT_RULE = (hljs, modes, {
  lineComments = false,
  selectorInterpolation
} = {}) => {
  const regex = hljs.regex;
  const comments = lineComments
    ? [ hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE ]
    : [ hljs.C_BLOCK_COMMENT_MODE ];
  const ident = SELECTOR_IDENT_RE('[a-zA-Z_-]', '[a-zA-Z0-9_-]');
  const id = SELECTOR_IDENT_RE('[a-zA-Z0-9_-]', '[a-zA-Z0-9_-]');
  const selectorGroup = {
    begin: /\(/,
    end: /\)/,
    contains: [
      ...comments,
      modes.ATTRIBUTE_SELECTOR_MODE,
      ...(selectorInterpolation ? [selectorInterpolation] : []),
      { match: regex.concat(/\./, ident), scope: 'selector-class' },
      { match: regex.concat(/#/, id), scope: 'selector-id' },
      {
        match: regex.concat(/::?/, '(?:' + PSEUDO_SELECTORS.join('|') + ')', /(?![\w-])/),
        scope: 'selector-pseudo'
      },
      'self'
    ]
  };
  return {
    // Less may use this name for a variable, a ruleset call, or a map lookup.
    begin: /@scope(?!\s*(?::|\[|\(\s*\)))(?=[\s({]|\/\*|$)/,
    beginScope: 'keyword',
    end: /(?=[{};])/,
    keywords: { $pattern: /[a-z-]+/, keyword: 'to' },
    contains: [ ...comments, selectorGroup ]
  };
};

// Sorting, then reversing makes sure longer attributes/elements like
// `font-weight` are matched fully instead of getting false positives on say `font`

const MEDIA_FEATURES = [
  'any-hover',
  'any-pointer',
  'aspect-ratio',
  'color',
  'color-gamut',
  'color-index',
  'device-aspect-ratio',
  'device-height',
  'device-width',
  'display-mode',
  'dynamic-range',
  'forced-colors',
  'grid',
  'height',
  'hover',
  'inverted-colors',
  'monochrome',
  'orientation',
  'overflow-block',
  'overflow-inline',
  'pointer',
  'prefers-color-scheme',
  'prefers-contrast',
  'prefers-reduced-data',
  'prefers-reduced-motion',
  'prefers-reduced-transparency',
  'resolution',
  'scan',
  'scripting',
  'update',
  'video-dynamic-range',
  'width',
  // TODO: find a better solution?
  'min-width',
  'max-width',
  'min-height',
  'max-height'
].sort().reverse();

// https://developer.mozilla.org/en-US/docs/Web/CSS/Pseudo-classes
const PSEUDO_CLASSES = [
  'active',
  'any-link',
  'blank',
  'checked',
  'current',
  'default',
  'defined',
  'dir', // dir()
  'disabled',
  'drop',
  'empty',
  'enabled',
  'first',
  'first-child',
  'first-of-type',
  'fullscreen',
  'future',
  'focus',
  'focus-visible',
  'focus-within',
  'has', // has()
  'host', // host or host()
  'host-context', // host-context()
  'hover',
  'indeterminate',
  'in-range',
  'invalid',
  'is', // is()
  'lang', // lang()
  'last-child',
  'last-of-type',
  'left',
  'link',
  'local-link',
  'not', // not()
  'nth-child', // nth-child()
  'nth-col', // nth-col()
  'nth-last-child', // nth-last-child()
  'nth-last-col', // nth-last-col()
  'nth-last-of-type', //nth-last-of-type()
  'nth-of-type', //nth-of-type()
  'only-child',
  'only-of-type',
  'optional',
  'out-of-range',
  'past',
  'placeholder-shown',
  'read-only',
  'read-write',
  'required',
  'right',
  'root',
  'scope',
  'target',
  'target-within',
  'user-invalid',
  'valid',
  'visited',
  'where' // where()
].sort().reverse();

const DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS = [
  'checkmark',
  'details-content',
  'file-selector-button',
  'picker',
  'picker-icon'
];

// https://developer.mozilla.org/en-US/docs/Web/CSS/Pseudo-elements
const PSEUDO_ELEMENTS = [
  ...DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS,
  'after',
  'backdrop',
  'before',
  'cue',
  'cue-region',
  'first-letter',
  'first-line',
  'grammar-error',
  'highlight',
  'marker',
  'part',
  'placeholder',
  'search-text',
  'selection',
  'slotted',
  'spelling-error',
  'target-text',
  'view-transition',
  'view-transition-group',
  'view-transition-group-children',
  'view-transition-image-pair',
  'view-transition-old',
  'view-transition-new',
].sort().reverse();

const ATTRIBUTES = [
  'accent-color',
  'align-content',
  'align-items',
  'align-self',
  'alignment-baseline',
  'all',
  'anchor-name',
  'anchor-scope',
  'animation',
  'animation-composition',
  'animation-delay',
  'animation-direction',
  'animation-duration',
  'animation-fill-mode',
  'animation-iteration-count',
  'animation-name',
  'animation-play-state',
  'animation-range',
  'animation-range-end',
  'animation-range-start',
  'animation-timeline',
  'animation-timing-function',
  'appearance',
  'aspect-ratio',
  'backdrop-filter',
  'backface-visibility',
  'background',
  'background-attachment',
  'background-blend-mode',
  'background-clip',
  'background-color',
  'background-image',
  'background-origin',
  'background-position',
  'background-position-x',
  'background-position-y',
  'background-repeat',
  'background-size',
  'baseline-shift',
  'block-size',
  'border',
  'border-block',
  'border-block-color',
  'border-block-end',
  'border-block-end-color',
  'border-block-end-style',
  'border-block-end-width',
  'border-block-start',
  'border-block-start-color',
  'border-block-start-style',
  'border-block-start-width',
  'border-block-style',
  'border-block-width',
  'border-bottom',
  'border-bottom-color',
  'border-bottom-left-radius',
  'border-bottom-right-radius',
  'border-bottom-style',
  'border-bottom-width',
  'border-collapse',
  'border-color',
  'border-end-end-radius',
  'border-end-start-radius',
  'border-image',
  'border-image-outset',
  'border-image-repeat',
  'border-image-slice',
  'border-image-source',
  'border-image-width',
  'border-inline',
  'border-inline-color',
  'border-inline-end',
  'border-inline-end-color',
  'border-inline-end-style',
  'border-inline-end-width',
  'border-inline-start',
  'border-inline-start-color',
  'border-inline-start-style',
  'border-inline-start-width',
  'border-inline-style',
  'border-inline-width',
  'border-left',
  'border-left-color',
  'border-left-style',
  'border-left-width',
  'border-radius',
  'border-right',
  'border-right-color',
  'border-right-style',
  'border-right-width',
  'border-spacing',
  'border-start-end-radius',
  'border-start-start-radius',
  'border-style',
  'border-top',
  'border-top-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-top-style',
  'border-top-width',
  'border-width',
  'bottom',
  'box-align',
  'box-decoration-break',
  'box-direction',
  'box-flex',
  'box-flex-group',
  'box-lines',
  'box-ordinal-group',
  'box-orient',
  'box-pack',
  'box-shadow',
  'box-sizing',
  'break-after',
  'break-before',
  'break-inside',
  'caption-side',
  'caret-color',
  'clear',
  'clip',
  'clip-path',
  'clip-rule',
  'color',
  'color-interpolation',
  'color-interpolation-filters',
  'color-profile',
  'color-rendering',
  'color-scheme',
  'column-count',
  'column-fill',
  'column-gap',
  'column-rule',
  'column-rule-color',
  'column-rule-style',
  'column-rule-width',
  'column-span',
  'column-width',
  'columns',
  'contain',
  'contain-intrinsic-block-size',
  'contain-intrinsic-height',
  'contain-intrinsic-inline-size',
  'contain-intrinsic-size',
  'contain-intrinsic-width',
  'container',
  'container-name',
  'container-type',
  'content',
  'content-visibility',
  'corner-bottom-left-shape',
  'corner-bottom-right-shape',
  'corner-shape',
  'corner-top-left-shape',
  'corner-top-right-shape',
  'counter-increment',
  'counter-reset',
  'counter-set',
  'cue',
  'cue-after',
  'cue-before',
  'cursor',
  'cx',
  'cy',
  'direction',
  'display',
  'dominant-baseline',
  'empty-cells',
  'enable-background',
  'field-sizing',
  'fill',
  'fill-opacity',
  'fill-rule',
  'filter',
  'flex',
  'flex-basis',
  'flex-direction',
  'flex-flow',
  'flex-grow',
  'flex-shrink',
  'flex-wrap',
  'float',
  'flood-color',
  'flood-opacity',
  'flow',
  'font',
  'font-display',
  'font-family',
  'font-feature-settings',
  'font-kerning',
  'font-language-override',
  'font-optical-sizing',
  'font-palette',
  'font-size',
  'font-size-adjust',
  'font-smooth',
  'font-smoothing',
  'font-stretch',
  'font-style',
  'font-synthesis',
  'font-synthesis-position',
  'font-synthesis-small-caps',
  'font-synthesis-style',
  'font-synthesis-weight',
  'font-variant',
  'font-variant-alternates',
  'font-variant-caps',
  'font-variant-east-asian',
  'font-variant-emoji',
  'font-variant-ligatures',
  'font-variant-numeric',
  'font-variant-position',
  'font-variation-settings',
  'font-weight',
  'forced-color-adjust',
  'gap',
  'glyph-orientation-horizontal',
  'glyph-orientation-vertical',
  'grid',
  'grid-area',
  'grid-auto-columns',
  'grid-auto-flow',
  'grid-auto-rows',
  'grid-column',
  'grid-column-end',
  'grid-column-start',
  'grid-gap',
  'grid-row',
  'grid-row-end',
  'grid-row-start',
  'grid-template',
  'grid-template-areas',
  'grid-template-columns',
  'grid-template-rows',
  'hanging-punctuation',
  'height',
  'hyphenate-character',
  'hyphenate-limit-chars',
  'hyphens',
  'icon',
  'image-orientation',
  'image-rendering',
  'image-resolution',
  'ime-mode',
  'initial-letter',
  'initial-letter-align',
  'inline-size',
  'inset',
  'inset-area',
  'inset-block',
  'inset-block-end',
  'inset-block-start',
  'inset-inline',
  'inset-inline-end',
  'inset-inline-start',
  'isolation',
  'justify-content',
  'justify-items',
  'justify-self',
  'kerning',
  'left',
  'letter-spacing',
  'lighting-color',
  'line-break',
  'line-height',
  'line-height-step',
  'list-style',
  'list-style-image',
  'list-style-position',
  'list-style-type',
  'margin',
  'margin-block',
  'margin-block-end',
  'margin-block-start',
  'margin-bottom',
  'margin-inline',
  'margin-inline-end',
  'margin-inline-start',
  'margin-left',
  'margin-right',
  'margin-top',
  'margin-trim',
  'marker',
  'marker-end',
  'marker-mid',
  'marker-start',
  'marks',
  'mask',
  'mask-border',
  'mask-border-mode',
  'mask-border-outset',
  'mask-border-repeat',
  'mask-border-slice',
  'mask-border-source',
  'mask-border-width',
  'mask-clip',
  'mask-composite',
  'mask-image',
  'mask-mode',
  'mask-origin',
  'mask-position',
  'mask-repeat',
  'mask-size',
  'mask-type',
  'masonry-auto-flow',
  'math-depth',
  'math-shift',
  'math-style',
  'max-block-size',
  'max-height',
  'max-inline-size',
  'max-width',
  'min-block-size',
  'min-height',
  'min-inline-size',
  'min-width',
  'mix-blend-mode',
  'nav-down',
  'nav-index',
  'nav-left',
  'nav-right',
  'nav-up',
  'none',
  'normal',
  'object-fit',
  'object-position',
  'offset',
  'offset-anchor',
  'offset-distance',
  'offset-path',
  'offset-position',
  'offset-rotate',
  'opacity',
  'order',
  'orphans',
  'outline',
  'outline-color',
  'outline-offset',
  'outline-style',
  'outline-width',
  'overflow',
  'overflow-anchor',
  'overflow-block',
  'overflow-clip-margin',
  'overflow-inline',
  'overflow-wrap',
  'overflow-x',
  'overflow-y',
  'overlay',
  'overscroll-behavior',
  'overscroll-behavior-block',
  'overscroll-behavior-inline',
  'overscroll-behavior-x',
  'overscroll-behavior-y',
  'padding',
  'padding-block',
  'padding-block-end',
  'padding-block-start',
  'padding-bottom',
  'padding-inline',
  'padding-inline-end',
  'padding-inline-start',
  'padding-left',
  'padding-right',
  'padding-top',
  'page',
  'page-break-after',
  'page-break-before',
  'page-break-inside',
  'paint-order',
  'pause',
  'pause-after',
  'pause-before',
  'perspective',
  'perspective-origin',
  'place-content',
  'place-items',
  'place-self',
  'pointer-events',
  'position',
  'position-anchor',
  'position-area',
  'position-try',
  'position-try-fallbacks',
  'position-try-order',
  'position-visibility',
  'print-color-adjust',
  'quotes',
  'r',
  'resize',
  'rest',
  'rest-after',
  'rest-before',
  'right',
  'rotate',
  'row-gap',
  'ruby-align',
  'ruby-position',
  'scale',
  'scroll-behavior',
  'scroll-margin',
  'scroll-margin-block',
  'scroll-margin-block-end',
  'scroll-margin-block-start',
  'scroll-margin-bottom',
  'scroll-margin-inline',
  'scroll-margin-inline-end',
  'scroll-margin-inline-start',
  'scroll-margin-left',
  'scroll-margin-right',
  'scroll-margin-top',
  'scroll-padding',
  'scroll-padding-block',
  'scroll-padding-block-end',
  'scroll-padding-block-start',
  'scroll-padding-bottom',
  'scroll-padding-inline',
  'scroll-padding-inline-end',
  'scroll-padding-inline-start',
  'scroll-padding-left',
  'scroll-padding-right',
  'scroll-padding-top',
  'scroll-snap-align',
  'scroll-snap-stop',
  'scroll-snap-type',
  'scroll-timeline',
  'scroll-timeline-axis',
  'scroll-timeline-name',
  'scrollbar-color',
  'scrollbar-gutter',
  'scrollbar-width',
  'shape-image-threshold',
  'shape-margin',
  'shape-outside',
  'shape-rendering',
  'speak',
  'speak-as',
  'src', // @font-face
  'stop-color',
  'stop-opacity',
  'stroke',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-opacity',
  'stroke-width',
  'tab-size',
  'table-layout',
  'text-align',
  'text-align-all',
  'text-align-last',
  'text-anchor',
  'text-combine-upright',
  'text-decoration',
  'text-decoration-color',
  'text-decoration-line',
  'text-decoration-skip',
  'text-decoration-skip-ink',
  'text-decoration-style',
  'text-decoration-thickness',
  'text-emphasis',
  'text-emphasis-color',
  'text-emphasis-position',
  'text-emphasis-style',
  'text-indent',
  'text-justify',
  'text-orientation',
  'text-overflow',
  'text-rendering',
  'text-shadow',
  'text-size-adjust',
  'text-transform',
  'text-underline-offset',
  'text-underline-position',
  'text-wrap',
  'text-wrap-mode',
  'text-wrap-style',
  'timeline-scope',
  'top',
  'touch-action',
  'transform',
  'transform-box',
  'transform-origin',
  'transform-style',
  'transition',
  'transition-behavior',
  'transition-delay',
  'transition-duration',
  'transition-property',
  'transition-timing-function',
  'translate',
  'unicode-bidi',
  'unicode-range',
  'user-modify',
  'user-select',
  'vector-effect',
  'vertical-align',
  'view-timeline',
  'view-timeline-axis',
  'view-timeline-inset',
  'view-timeline-name',
  'view-transition-class',
  'view-transition-group',
  'view-transition-name',
  'view-transition-scope',
  'visibility',
  'voice-balance',
  'voice-duration',
  'voice-family',
  'voice-pitch',
  'voice-range',
  'voice-rate',
  'voice-stress',
  'voice-volume',
  'white-space',
  'white-space-collapse',
  'widows',
  'width',
  'will-change',
  'word-break',
  'word-spacing',
  'word-wrap',
  'writing-mode',
  'x',
  'y',
  'z-index',
  'zoom'
].sort().reverse();

const COUNTER_STYLE_DESCRIPTORS = [
  'additive-symbols', 'fallback', 'negative', 'pad', 'prefix',
  'range', 'speak-as', 'suffix', 'symbols', 'system'
];

const COUNTER_STYLE_AT_RULE = (hljs, modes, { lineComments = false } = {}) => {
  const regex = hljs.regex;
  const comments = lineComments
    ? [ hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE ]
    : [ hljs.C_BLOCK_COMMENT_MODE ];
  const trivia = /(?:[\t\n\f\r ]|\/\*(?:[^*]|\*(?!\/))*\*\/)/;
  const ident = SELECTOR_IDENT_RE('[a-zA-Z_\\u0080-\\uffff-]', '[a-zA-Z0-9_\\u0080-\\uffff-]');
  const values = [
    ...comments,
    hljs.QUOTE_STRING_MODE,
    hljs.APOS_STRING_MODE,
    modes.CSS_NUMBER_MODE,
    modes.FUNCTION_DISPATCH
  ];
  const parameters = {
    begin: /\(/,
    end: /\)/,
    contains: [ ...values, 'self' ]
  };
  return {
    begin: regex.concat(
      /@counter-style/,
      regex.lookahead(regex.concat(trivia, '+', ident, trivia, '*', /\{/))
    ),
    beginScope: 'keyword',
    end: /\}/,
    contains: [
      ...comments,
      {
        begin: [
          /(?:^|[\s;{])/,
          regex.either(...COUNTER_STYLE_DESCRIPTORS),
          regex.lookahead(regex.concat(trivia, '*', /:/))
        ],
        beginScope: { 2: 'attribute' },
        end: /(?=[;}])/,
        contains: [ ...values, parameters ]
      }
    ]
  };
};

// some grammars use them all as a single group
const PSEUDO_SELECTORS = PSEUDO_CLASSES.concat(PSEUDO_ELEMENTS).sort().reverse();

/*
Language: CSS
Category: common, css, web
Website: https://developer.mozilla.org/en-US/docs/Web/CSS
*/


/** @type LanguageFn */
function css(hljs) {
  const regex = hljs.regex;
  const modes = MODES(hljs);
  const VENDOR_PREFIX = { begin: /-(webkit|moz|ms|o)-(?=[a-z])/ };
  const AT_MODIFIERS = "and or not only";
  const AT_PROPERTY_RE = /@-?\w[\w]*(-\w+)*/; // @-webkit-keyframes
  const IDENT_RE = SELECTOR_IDENT_RE('[a-zA-Z-]', '[a-zA-Z0-9_-]');
  const STRINGS = [
    hljs.APOS_STRING_MODE,
    hljs.QUOTE_STRING_MODE
  ];

  return {
    name: 'CSS',
    case_insensitive: true,
    illegal: /[=|'\$]/,
    keywords: { keyframePosition: "from to" },
    classNameAliases: {
      // for visual continuity with `tag {}` and because we
      // don't have a great class for this?
      keyframePosition: "selector-tag" },
    contains: [
      modes.BLOCK_COMMENT,
      COUNTER_STYLE_AT_RULE(hljs, modes),
      VENDOR_PREFIX,
      // to recognize keyframe 40% etc which are outside the scope of our
      // attribute value mode
      modes.CSS_NUMBER_MODE,
      {
        className: 'selector-id',
        begin: '#' + SELECTOR_IDENT_RE('[A-Za-z0-9_-]', '[A-Za-z0-9_-]'),
        relevance: 0
      },
      {
        className: 'selector-class',
        begin: '\\.' + IDENT_RE,
        relevance: 0
      },
      modes.ATTRIBUTE_SELECTOR_MODE,
      {
        className: 'selector-pseudo',
        variants: [
          { begin: ':(' + PSEUDO_CLASSES.join('|') + ')' },
          { begin: ':(:)?(' + PSEUDO_ELEMENTS.join('|') + ')' }
        ]
      },
      // we may actually need this (12/2020)
      // { // pseudo-selector params
      //   begin: /\(/,
      //   end: /\)/,
      //   contains: [ hljs.CSS_NUMBER_MODE ]
      // },
      modes.CSS_VARIABLE,
      {
        className: 'attribute',
        begin: '\\b(' + ATTRIBUTES.join('|') + ')\\b'
      },
      // attribute values
      {
        begin: /:/,
        end: /[;}{]/,
        contains: [
          modes.BLOCK_COMMENT,
          modes.HEXCOLOR,
          modes.IMPORTANT,
          modes.CSS_NUMBER_MODE,
          modes.UNICODE_RANGE,
          ...STRINGS,
          // Swallow URL tokens before illegal `=`, `'`, or `$` can see them.
          modes.URL_FUNCTION,
          modes.FUNCTION_DISPATCH,
          // after functions, so `var`/`calc` stay built_in; see CSS_IDENTIFIER
          modes.CSS_IDENTIFIER
        ]
      },
      SCOPE_AT_RULE(hljs, modes),
      {
        begin: regex.lookahead(/@/),
        end: '[{;]',
        illegal: /:/, // break on Less variables @var: ...
        contains: [
          {
            className: 'keyword',
            begin: AT_PROPERTY_RE
          },
          {
            // Prelude starts at whitespace, `(`, or a comment — not `:`, so
            // `@supports:` still hits illegal and stays a Less variable.
            begin: /(?=[\s(/])/,
            endsWithParent: true,
            excludeEnd: true,
            keywords: {
              $pattern: /[a-z-]+/,
              keyword: AT_MODIFIERS,
              attribute: MEDIA_FEATURES.join(" ")
            },
            contains: [
              modes.BLOCK_COMMENT,
              {
                match: /\bselector(?=\()/,
                scope: 'built_in'
              },
              {
                begin: /[a-z-]+(?=:)/,
                className: "attribute"
              },
              ...STRINGS,
              modes.CSS_NUMBER_MODE
            ]
          }
        ]
      },
      {
        className: 'selector-tag',
        begin: '\\b(' + TAGS.join('|') + ')\\b'
      }
    ]
  };
}/*
Language: HTML, XML
Website: https://www.w3.org/XML/
Category: common, web
Audit: 2020
*/

/** @type LanguageFn */
function xml(hljs) {
  const regex = hljs.regex;
  // XML names can have the following additional letters: https://www.w3.org/TR/xml/#NT-NameChar
  // OTHER_NAME_CHARS = /[:\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]/;
  // Element names start with NAME_START_CHAR followed by optional other Unicode letters, ASCII digits, hyphens, underscores, and periods
  // const TAG_NAME_RE = regex.concat(/[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, regex.optional(/[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*:/), /[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*/);;
  // const XML_IDENT_RE = /[A-Z_a-z:\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]+/;
  // const TAG_NAME_RE = regex.concat(/[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, regex.optional(/[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*:/), /[A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*/);
  // however, to cater for performance and more Unicode support rely simply on the Unicode letter class
  const TAG_NAME_RE = regex.concat(/[\p{L}_]/u, regex.optional(/[\p{L}0-9_.-]*:/u), /[\p{L}0-9_.-]*/u);
  const XML_IDENT_RE = /[\p{L}0-9._:-]+/u;
  const XML_ENTITIES = {
    className: 'symbol',
    begin: /&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/
  };
  const XML_META_KEYWORDS = {
    begin: /\s/,
    contains: [
      {
        className: 'keyword',
        begin: /#?[a-z_][a-z1-9_-]+/,
        illegal: /\n/
      }
    ]
  };
  const XML_META_PAR_KEYWORDS = hljs.inherit(XML_META_KEYWORDS, {
    begin: /\(/,
    end: /\)/
  });
  const APOS_META_STRING_MODE = hljs.inherit(hljs.APOS_STRING_MODE, { className: 'string' });
  const QUOTE_META_STRING_MODE = hljs.inherit(hljs.QUOTE_STRING_MODE, { className: 'string' });
  const TAG_INTERNALS = {
    endsWithParent: true,
    illegal: /</,
    relevance: 0,
    contains: [
      {
        className: 'attr',
        begin: XML_IDENT_RE,
        relevance: 0
      },
      {
        begin: /=\s*/,
        relevance: 0,
        contains: [
          {
            className: 'string',
            endsParent: true,
            variants: [
              {
                begin: /"/,
                end: /"/,
                contains: [ XML_ENTITIES ]
              },
              {
                begin: /'/,
                end: /'/,
                contains: [ XML_ENTITIES ]
              },
              { begin: /[^\s"'=<>`]+/ }
            ]
          }
        ]
      }
    ]
  };
  return {
    name: 'HTML, XML',
    aliases: [
      'html',
      'xhtml',
      'rss',
      'atom',
      'xjb',
      'xsd',
      'xsl',
      'plist',
      'wsf',
      'svg'
    ],
    case_insensitive: true,
    unicodeRegex: true,
    contains: [
      {
        className: 'meta',
        begin: /<![a-z]/,
        end: />/,
        relevance: 10,
        contains: [
          XML_META_KEYWORDS,
          QUOTE_META_STRING_MODE,
          APOS_META_STRING_MODE,
          XML_META_PAR_KEYWORDS,
          {
            begin: /\[/,
            end: /\]/,
            contains: [
              {
                className: 'meta',
                begin: /<![a-z]/,
                end: />/,
                contains: [
                  XML_META_KEYWORDS,
                  XML_META_PAR_KEYWORDS,
                  QUOTE_META_STRING_MODE,
                  APOS_META_STRING_MODE
                ]
              }
            ]
          }
        ]
      },
      hljs.COMMENT(
        /<!--/,
        /-->/,
        { relevance: 10 }
      ),
      {
        begin: /<!\[CDATA\[/,
        end: /\]\]>/,
        relevance: 10
      },
      XML_ENTITIES,
      // xml processing instructions
      {
        className: 'meta',
        end: /\?>/,
        variants: [
          {
            begin: /<\?xml/,
            relevance: 10,
            contains: [
              QUOTE_META_STRING_MODE
            ]
          },
          {
            begin: /<\?[a-z][a-z0-9]+/,
          }
        ]

      },
      {
        className: 'tag',
        /*
        The lookahead pattern (?=...) ensures that 'begin' only matches
        '<style' as a single word, followed by a whitespace or an
        ending bracket.
        */
        begin: /<style(?=\s|>)/,
        end: />/,
        keywords: { name: 'style' },
        contains: [ TAG_INTERNALS ],
        starts: {
          end: /<\/style>/,
          returnEnd: true,
          subLanguage: 'css'
        }
      },
      {
        className: 'tag',
        // See the comment in the <style tag about the lookahead pattern
        begin: /<script(?=\s|>)/,
        end: />/,
        keywords: { name: 'script' },
        contains: [ TAG_INTERNALS ],
        starts: {
          end: /<\/script>/,
          returnEnd: true,
          subLanguage: 'javascript'
        }
      },
      // we need this for now for jSX
      {
        className: 'tag',
        begin: /<>|<\/>/
      },
      // open tag
      {
        className: 'tag',
        begin: regex.concat(
          /</,
          regex.lookahead(regex.concat(
            TAG_NAME_RE,
            // <tag/>
            // <tag>
            // <tag ...
            regex.either(/\/>/, />/, /\s/)
          ))
        ),
        end: /\/?>/,
        contains: [
          {
            className: 'name',
            begin: TAG_NAME_RE,
            relevance: 0,
            starts: TAG_INTERNALS
          }
        ]
      },
      // close tag
      {
        className: 'tag',
        begin: regex.concat(
          /<\//,
          regex.lookahead(regex.concat(
            TAG_NAME_RE, />/
          ))
        ),
        contains: [
          {
            className: 'name',
            begin: TAG_NAME_RE,
            relevance: 0
          },
          {
            begin: />/,
            relevance: 0,
            endsParent: true
          }
        ]
      }
    ]
  };
}/*
Language: Markdown
Requires: xml.js
Author: John Crepezzi <john.crepezzi@gmail.com>
Website: https://daringfireball.net/projects/markdown/
Category: common, markup
*/

function markdown(hljs) {
  const INLINE_HTML = {
    begin: /<\/?[A-Za-z_]/,
    end: '>',
    subLanguage: 'xml',
    relevance: 0
  };
  // https://spec.commonmark.org/0.31.2/#thematic-breaks
  // three or more `-`, `*` or `_`, all the same character, optionally
  // separated and followed by spaces or tabs, and nothing else on the line
  const HORIZONTAL_RULE = { match: /^ {0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/ };
  const CODE = {
    className: 'code',
    variants: [
      // TODO: fix to allow these to work with sublanguage also
      // Per CommonMark §4.5, a closing fence must be at least as long (>=) as
      // the opening fence; shorter fences inside are content, longer ones close it.
      {
        begin: /(`{3,})(?=[^`])/,
        end: /(`{3,})[ ]*/,
        'on:begin': (m, resp) => { resp.data._beginLen = m[1].length; },
        'on:end': (m, resp) => { if (m[1].length < resp.data._beginLen) resp.ignoreMatch(); }
      },
      {
        begin: /(~{3,})(?=[^~])/,
        end: /(~{3,})[ ]*/,
        'on:begin': (m, resp) => { resp.data._beginLen = m[1].length; },
        'on:end': (m, resp) => { if (m[1].length < resp.data._beginLen) resp.ignoreMatch(); }
      },
      // needed to allow markdown as a sublanguage to work
      {
        begin: '```',
        end: '```+[ ]*$'
      },
      {
        begin: '~~~',
        end: '~~~+[ ]*$'
      },
      { begin: '`.+?`' },
      {
        begin: '(?=^( {4}|\\t))',
        // use contains to gobble up multiple lines to allow the block to be whatever size
        // but only have a single open/close tag vs one per line
        contains: [
          {
            begin: '^( {4}|\\t)',
            end: '(\\n)$'
          }
        ],
        relevance: 0
      }
    ]
  };
  const LIST = {
    className: 'bullet',
    begin: '^[ \t]*([*+-]|(\\d+\\.))(?=\\s+)',
    end: '\\s+',
    excludeEnd: true
  };
  const LINK_REFERENCE = {
    begin: /^\[[^\n]+\]:/,
    returnBegin: true,
    contains: [
      {
        className: 'symbol',
        begin: /\[/,
        end: /\]/,
        excludeBegin: true,
        excludeEnd: true
      },
      {
        className: 'link',
        begin: /:\s*/,
        end: /$/,
        excludeBegin: true
      }
    ]
  };
  // The modes below consume the actual link. To decide whether to enter
  // them, scan once per line for the last complete separator of each kind.
  // Every earlier opening bracket can reuse those positions (#4631).
  const scheme = /(?:(?:data|javascript|mailto):|[A-Za-z][A-Za-z0-9+.-]*:\/\/)/y;
  function scanLinks(text, start) {
    const last = {
      reference: -1,
      absolute: -1,
      relative: -1,
      any: -1
    };
    const pending = Object.assign({}, last);
    let end = start;
    for (; end < text.length && !/[\n\r\u2028\u2029]/.test(text[end]); end++) {
      if (text[end] === ']') {
        last.reference = pending.reference;
        if (text[end + 1] === '[') pending.reference = end;
        if (text[end + 1] !== '(') continue;
        pending.any = end;
        scheme.lastIndex = end + 2;
        if (scheme.test(text)) pending.absolute = end;
        if (/[./?&#]/.test(text[end + 2])) pending.relative = end;
      } else if (text[end] === ')') {
        last.any = pending.any;
        last.absolute = pending.absolute;
        last.relative = pending.relative;
      }
    }
    return {
      start,
      end,
      last
    };
  }

  // Variants share mode data. Compiled modes outlive a highlight call, so
  // positions are valid only for the same input and scanned line.
  const linkData = {};
  function linkVariant(kind, relevance) {
    return {
      data: linkData,
      begin: /\[/,
      relevance,
      'on:begin': (match, response) => {
        const { index } = match;
        const { data } = response;
        if (data.input !== match.input || index < data.line.start || index >= data.line.end) {
          data.line = scanLinks(match.input, index);
          data.input = match.input;
        }
        const { last } = data.line;
        // Only the catch-all variant accepts empty text.
        if (last[kind] < index + (kind === 'any' ? 1 : 2)) response.ignoreMatch();
      }
    };
  }

  // Keep the resumed matcher at this position when all variants decline.
  const PLAIN_BRACKET = {
    match: /\[/,
    relevance: 0
  };
  const LINK = {
    variants: [
      linkVariant('reference', 0),
      linkVariant('absolute', 2),
      linkVariant('relative', 1),
      linkVariant('any', 0)
    ],
    returnBegin: true,
    contains: [
      // empty strings for alt or link text
      { match: /\[(?=\])/ },
      {
        className: 'string',
        relevance: 0,
        begin: '\\[',
        end: '\\]',
        excludeBegin: true,
        returnEnd: true
      },
      {
        className: 'link',
        relevance: 0,
        begin: '\\]\\(',
        end: '\\)',
        excludeBegin: true,
        excludeEnd: true
      },
      {
        className: 'symbol',
        relevance: 0,
        begin: '\\]\\[',
        end: '\\]',
        excludeBegin: true,
        excludeEnd: true
      }
    ]
  };
  const BOLD = {
    className: 'strong',
    contains: [], // defined later
    variants: [
      {
        begin: /_{2}(?!\s)/,
        end: /_{2}/
      },
      {
        begin: /\*{2}(?!\s)/,
        end: /\*{2}/
      }
    ]
  };
  const ITALIC = {
    className: 'emphasis',
    contains: [], // defined later
    variants: [
      {
        begin: /\*(?![*\s])/,
        end: /\*/
      },
      {
        begin: /_(?![_\s])/,
        end: /_/,
        relevance: 0
      }
    ]
  };

  // 3 level deep nesting is not allowed because it would create confusion
  // in cases like `***testing***` because where we don't know if the last
  // `***` is starting a new bold/italic or finishing the last one
  const BOLD_WITHOUT_ITALIC = hljs.inherit(BOLD, { contains: [] });
  const ITALIC_WITHOUT_BOLD = hljs.inherit(ITALIC, { contains: [] });
  BOLD.contains.push(ITALIC_WITHOUT_BOLD);
  ITALIC.contains.push(BOLD_WITHOUT_ITALIC);

  let CONTAINABLE = [
    INLINE_HTML,
    LINK,
    PLAIN_BRACKET
  ];

  [
    BOLD,
    ITALIC,
    BOLD_WITHOUT_ITALIC,
    ITALIC_WITHOUT_BOLD
  ].forEach(m => {
    m.contains = m.contains.concat(CONTAINABLE);
  });

  CONTAINABLE = CONTAINABLE.concat(BOLD, ITALIC);

  const HEADER = {
    className: 'section',
    variants: [
      {
        begin: '^#{1,6}',
        end: '$',
        contains: CONTAINABLE
      },
      {
        begin: '(?=^.+?\\n[=-]{2,}$)',
        contains: [
          { begin: '^[=-]*$' },
          {
            begin: '^',
            end: "\\n",
            contains: CONTAINABLE
          }
        ]
      }
    ]
  };

  const BLOCKQUOTE = {
    className: 'quote',
    begin: '^>\\s+',
    contains: CONTAINABLE,
    end: '$'
  };

  const ENTITY = {
    // https://spec.commonmark.org/0.31.2/#entity-references
    scope: 'literal',
    match: /&([a-zA-Z0-9]+|#[0-9]{1,7}|#[Xx][0-9a-fA-F]{1,6});/
  };

  return {
    name: 'Markdown',
    aliases: [
      'md',
      'mkdown',
      'mkd'
    ],
    contains: [
      HEADER,
      INLINE_HTML,
      LIST,
      // must come before BOLD/ITALIC so that a `***` or `___` thematic break
      // isn't mistaken for the start of bold text
      HORIZONTAL_RULE,
      BOLD,
      ITALIC,
      BLOCKQUOTE,
      CODE,
      LINK,
      LINK_REFERENCE,
      PLAIN_BRACKET,
      ENTITY
    ]
  };
}/*
Language: YAML
Description: Yet Another Markdown Language
Author: Stefan Wienert <stwienert@gmail.com>
Contributors: Carl Baxter <carl@cbax.tech>
Requires: ruby.js
Website: https://yaml.org
Category: common, config
*/
function yaml(hljs) {
  const regex = hljs.regex;
  const LITERALS = 'true false yes no null';

  // YAML spec allows non-reserved URI characters in tags.
  const URI_CHARACTERS = '[\\w#;/?:@&=+$,.~*\'()[\\]]+';

  // https://yaml.org/spec/1.2.2/#692-node-anchors and #71-alias-nodes
  // An anchor name may hold any non-space character except the flow
  // indicators `,[]{}`. Requiring a word character first keeps value-start
  // globs (`files: *.log`) as strings.
  const ANCHOR_NAME_RE = /\w[^\s,[\]{}]*/;

  // `&` and `*` are only node properties where a node can start: at the
  // start of a line, after `- `, `? ` or `: `, after a flow indicator, or
  // after a tag. Elsewhere they are part of a plain scalar (`see *notes`).
  // (A callback because grammars may not use look-behind; Safari.)
  const NODE_START_BEFORE_RE = /(?:^[ \t]*|[-?:][ \t]+|[[{,][ \t]*|(?:^|\s)!\S*[ \t]+)$/;
  const onlyAtNodeStart = (match, response) => {
    // Slice first so finding the line break itself is also bounded.
    const lookback = match.input.slice(Math.max(0, match.index - 128), match.index);
    const lineStart = lookback.lastIndexOf('\n') + 1;
    const before = lookback.slice(lineStart);
    if (!NODE_START_BEFORE_RE.test(before)) response.ignoreMatch();
  };

  // The bounded KEY run below can also start in the middle of a long plain
  // scalar, so a run of key characters longer than the limit that ends in a
  // colon would otherwise highlight its trailing slice as a key - a misleading
  // suffix scope on invalid YAML. Reject such suffixes: the run of key
  // characters ending at this colon (whatever precedes the match plus the
  // match's own key characters) must fit inside the 1024-character limit.
  // Bounded window probe: T key characters immediately before the match.
  // The window is raw text, so leading indentation counts toward the budget
  // too - a conservative bias of at most an indent's width near the limit.
  // (A callback because grammars may not use look-behind; Safari.)
  const KEY_RUN_CHAR_CLASS = '[\\w*@ :()\\./-]';
  const runProbes = new Map(); // T -> RegExp; <= 1024 immutable entries, safe to share
  const withinImplicitKeyLimit = (match, response) => {
    const keyChars = match[0].length - 1; // the match is the key run plus its colon
    const T = 1025 - keyChars;
    if (match.index < T) return; // not enough room before the match to be too long
    let probe = runProbes.get(T);
    if (!probe) {
      probe = new RegExp('^' + KEY_RUN_CHAR_CLASS + '{' + T + '}$');
      runProbes.set(T, probe);
    }
    if (probe.test(match.input.slice(match.index - T, match.index))) {
      response.ignoreMatch();
    }
  };

  // Define keys as starting with a word character
  // ...containing word chars, spaces, colons, forward-slashes, hyphens and periods
  // ...and ending with a colon followed immediately by a space, tab or newline.
  // The YAML spec allows for much more than this, but this covers most use-cases.
  const KEY = {
    scope: 'attr',
    variants: [
      // added brackets support and special char support
      // Bounded on purpose: YAML caps an implicit key at 1024 characters
      // (spec 1.2.2, sections 7.4.2 and 8.2.2). Unbounded, a long line with no
      // key was rescanned to its end from every word - quadratic in the length
      // of the line. See #4582.
      {
        begin: /[\w*@][\w*@ :()\./-]{0,1023}:(?=[ \t]|$)/,
        'on:begin': withinImplicitKeyLimit
      },
      { // double quoted keys - with brackets and special char support
        begin: /"[\w*@][\w*@ :()\./-]*":(?=[ \t]|$)/ },
      { // single quoted keys - with brackets and special char support
        begin: /'[\w*@][\w*@ :()\./-]*':(?=[ \t]|$)/ },
    ]
  };
  
  const TEMPLATE_VARIABLES = {
    className: 'template-variable',
    variants: [
      { // jinja templates Ansible
        begin: /\{\{/,
        end: /\}\}/
      },
      { // Ruby i18n
        begin: /%\{/,
        end: /\}/
      }
    ]
  };

  const SINGLE_QUOTE_STRING = {
    className: 'string',
    relevance: 0,
    begin: /'/,
    end: /'/,
    contains: [
      {
        match: /''/,
        scope: 'char.escape',
        relevance: 0
      }
    ]
  };

  const STRING = {
    className: 'string',
    relevance: 0,
    variants: [
      {
        begin: /"/,
        end: /"/
      },
      { begin: /\S+/ }
    ],
    contains: [
      hljs.BACKSLASH_ESCAPE,
      TEMPLATE_VARIABLES
    ]
  };

  // Strings inside of value containers (objects) can't contain braces,
  // brackets, or commas
  const CONTAINER_STRING = hljs.inherit(STRING, { variants: [
    {
      begin: /'/,
      end: /'/,
      contains: [
        {
          begin: /''/,
          relevance: 0
        }
      ]
    },
    {
      begin: /"/,
      end: /"/
    },
    { begin: /[^\s,{}[\]]+/ }
  ] });

  const DATE_RE = '[0-9]{4}(-[0-9][0-9]){0,2}';
  const TIME_RE = '([Tt \\t][0-9][0-9]?(:[0-9][0-9]){2})?';
  const FRACTION_RE = '(\\.[0-9]*)?';
  const ZONE_RE = '([ \\t])*(Z|[-+][0-9][0-9]?(:[0-9][0-9])?)?';
  const TIMESTAMP = {
    className: 'number',
    begin: '\\b' + DATE_RE + TIME_RE + FRACTION_RE + ZONE_RE + '\\b'
  };

  const VALUE_CONTAINER = {
    end: ',',
    endsWithParent: true,
    excludeEnd: true,
    keywords: LITERALS,
    relevance: 0
  };
  const OBJECT = {
    begin: /\{/,
    end: /\}/,
    contains: [ VALUE_CONTAINER ],
    illegal: '\\n',
    relevance: 0
  };
  const ARRAY = {
    begin: '\\[',
    end: '\\]',
    contains: [ VALUE_CONTAINER ],
    illegal: '\\n',
    relevance: 0
  };

  const MODES = [
    KEY,
    {
      className: 'meta',
      begin: '^---\\s*$',
      relevance: 10
    },
    { // multi line string
      // WHY: blank-line pieces stay non-capturing so \2 is the indent
      // group `( +)`. Capturing them would make indent \3 and \2 empty,
      // so the block would swallow following keys.
      scope: 'string',
      begin: regex.concat(
        /[\|>]/, // | or > indicator
        /([1-9]?[+-])?/, // optional chomp / indent indicator
        /(?:[ ]*\n)+/, // header newline plus leading blank lines
        /( +)/, // indent of the first content line (\2)
        /[^ ][^\n]*\n/, // first non-blank content line
        regex.anyNumberOfTimes(regex.concat(
          regex.anyNumberOfTimes(/[ ]*\n/), // blank lines between content
          /\2[^\n]+\n?/ // same indent; final newline optional
        ))
      )
    },
    { // Ruby/Rails erb
      begin: '<%[%=-]?',
      end: '[%-]?%>',
      subLanguage: 'ruby',
      excludeBegin: true,
      excludeEnd: true,
      relevance: 0
    },
    { // named tags
      className: 'type',
      begin: '!\\w+!' + URI_CHARACTERS
    },
    // https://yaml.org/spec/1.2/spec.html#id2784064
    { // verbatim tags
      className: 'type',
      begin: '!<' + URI_CHARACTERS + ">"
    },
    { // primary tags
      className: 'type',
      begin: '!' + URI_CHARACTERS
    },
    { // secondary tags
      className: 'type',
      begin: '!!' + URI_CHARACTERS
    },
    { // anchor &ref
      scope: 'meta',
      match: regex.concat('&', ANCHOR_NAME_RE),
      'on:begin': onlyAtNodeStart
    },
    { // alias *ref
      scope: 'meta',
      match: regex.concat(/\*/, ANCHOR_NAME_RE),
      'on:begin': onlyAtNodeStart
    },
    { // array listing
      className: 'bullet',
      // TODO: remove |$ hack when we have proper look-ahead support
      begin: '-(?=[ ]|$)',
      relevance: 0
    },
    hljs.HASH_COMMENT_MODE,
    {
      beginKeywords: LITERALS,
      keywords: { literal: LITERALS }
    },
    TIMESTAMP,
    // numbers are any valid C-style number that
    // sit isolated from other words
    {
      className: 'number',
      begin: hljs.C_NUMBER_RE + '\\b',
      relevance: 0
    },
    OBJECT,
    ARRAY,
    SINGLE_QUOTE_STRING,
    STRING
  ];

  const VALUE_MODES = [ ...MODES ];
  VALUE_MODES.pop();
  VALUE_MODES.push(CONTAINER_STRING);
  VALUE_CONTAINER.contains = VALUE_MODES;

  return {
    name: 'YAML',
    case_insensitive: true,
    aliases: [ 'yml' ],
    contains: MODES
  };
}/*
Language: Batch file (DOS)
Author: Alexander Makarov <sam@rmcreative.ru>
Contributors: Anton Kochkov <anton.kochkov@gmail.com>
Website: https://en.wikipedia.org/wiki/Batch_file
Category: scripting
*/

/** @type LanguageFn */
function dos(hljs) {
  const COMMENT = hljs.COMMENT(
    /^\s*@?rem\b/, /$/,
    { relevance: 10 }
  );
  const DOUBLE_COLON_COMMENT = hljs.COMMENT(
    /^\s*::/, /$/
  );
  const LABEL = {
    className: 'symbol',
    begin: /^\s*:[A-Za-z._?][A-Za-z0-9_$#@~.?]*/,
    relevance: 0
  };
  const GOTO = {
    match: [
      /\bgoto\b/,
      /\s*/,
      /:?[A-Za-z._?][A-Za-z0-9_$#@~.?]*/
    ],
    scope: {
      1: 'keyword',
      3: 'symbol'
    }
  };
  const KEYWORDS = [
    "if",
    "else",
    "goto",
    "for",
    "in",
    "do",
    "call",
    "exit",
    "not",
    "exist",
    "errorlevel",
    "defined",
    "equ",
    "neq",
    "lss",
    "leq",
    "gtr",
    "geq"
  ];
  const BUILT_INS = [
    "prn",
    "nul",
    "lpt3",
    "lpt2",
    "lpt1",
    "con",
    "com4",
    "com3",
    "com2",
    "com1",
    "aux",
    "shift",
    "cd",
    "dir",
    "echo",
    "setlocal",
    "endlocal",
    "set",
    "pause",
    "copy",
    "append",
    "assoc",
    "at",
    "attrib",
    "break",
    "cacls",
    "cd",
    "chcp",
    "chdir",
    "chkdsk",
    "chkntfs",
    "cls",
    "cmd",
    "color",
    "comp",
    "compact",
    "convert",
    "date",
    "dir",
    "diskcomp",
    "diskcopy",
    "doskey",
    "erase",
    "fs",
    "find",
    "findstr",
    "format",
    "ftype",
    "graftabl",
    "help",
    "keyb",
    "label",
    "md",
    "mkdir",
    "mode",
    "more",
    "move",
    "path",
    "pause",
    "print",
    "popd",
    "pushd",
    "promt",
    "rd",
    "recover",
    "rem",
    "rename",
    "replace",
    "restore",
    "rmdir",
    "shift",
    "sort",
    "start",
    "subst",
    "time",
    "title",
    "tree",
    "type",
    "ver",
    "verify",
    "vol",
    // winutils
    "ping",
    "net",
    "ipconfig",
    "taskkill",
    "xcopy",
    "ren",
    "del"
  ];
  return {
    name: 'Batch file (DOS)',
    aliases: [
      'bat',
      'batch',
      'cmd'
    ],
    case_insensitive: true,
    illegal: /\/\*/,
    keywords: {
      keyword: KEYWORDS,
      built_in: BUILT_INS
    },
    contains: [
      {
        className: 'variable',
        begin: /%%[^ ]|%[^ ]+?%|![^ ]+?!/
      },
      DOUBLE_COLON_COMMENT,
      GOTO,
      LABEL,
      {
        className: 'number',
        begin: '\\b\\d+',
        relevance: 0
      },
      COMMENT
    ]
  };
}/*
 Language: SQL
 Website: https://en.wikipedia.org/wiki/SQL
 Category: common, database
 */

/*

Goals:

SQL is intended to highlight basic/common SQL keywords and expressions

- If pretty much every single SQL server includes supports, then it's a canidate.
- It is NOT intended to include tons of vendor specific keywords (Oracle, MySQL,
  PostgreSQL) although the list of data types is purposely a bit more expansive.
- For more specific SQL grammars please see:
  - PostgreSQL and PL/pgSQL - core
  - T-SQL - https://github.com/highlightjs/highlightjs-tsql
  - sql_more (core)

 */

function sql(hljs) {
  const regex = hljs.regex;
  const COMMENT_MODE = hljs.COMMENT('--', '$');
  const STRING = {
    scope: 'string',
    variants: [
      {
        begin: /'/,
        end: /'/,
        contains: [ { match: /''/ } ]
      }
    ]
  };
  const QUOTED_IDENTIFIER = {
    begin: /"/,
    end: /"/,
    contains: [ { match: /""/ } ]
  };

  const LITERALS = [
    "true",
    "false",
    // Not sure it's correct to call NULL literal, and clauses like IS [NOT] NULL look strange that way.
    // "null",
    "unknown"
  ];

  const MULTI_WORD_TYPES = [
    "double precision",
    "large object",
    "with timezone",
    "without timezone"
  ];

  const TYPES = [
    'bigint',
    'binary',
    'blob',
    'boolean',
    'char',
    'character',
    'clob',
    'date',
    'dec',
    'decfloat',
    'decimal',
    'float',
    'int',
    'integer',
    'interval',
    'nchar',
    'nclob',
    'national',
    'numeric',
    'real',
    'row',
    'smallint',
    'time',
    'timestamp',
    'varchar',
    'varying', // modifier (character varying)
    'varbinary'
  ];

  const NON_RESERVED_WORDS = [
    "add",
    "asc",
    "collation",
    "desc",
    "final",
    "first",
    "last",
    "view"
  ];

  // https://jakewheat.github.io/sql-overview/sql-2016-foundation-grammar.html#reserved-word
  const RESERVED_WORDS = [
    "abs",
    "acos",
    "all",
    "allocate",
    "alter",
    "and",
    "any",
    "are",
    "array",
    "array_agg",
    "array_max_cardinality",
    "as",
    "asensitive",
    "asin",
    "asymmetric",
    "at",
    "atan",
    "atomic",
    "authorization",
    "avg",
    "begin",
    "begin_frame",
    "begin_partition",
    "between",
    "bigint",
    "binary",
    "blob",
    "boolean",
    "both",
    "by",
    "call",
    "called",
    "cardinality",
    "cascaded",
    "case",
    "cast",
    "ceil",
    "ceiling",
    "char",
    "char_length",
    "character",
    "character_length",
    "check",
    "classifier",
    "clob",
    "close",
    "coalesce",
    "collate",
    "collect",
    "column",
    "commit",
    "condition",
    "connect",
    "constraint",
    "contains",
    "convert",
    "copy",
    "corr",
    "corresponding",
    "cos",
    "cosh",
    "count",
    "covar_pop",
    "covar_samp",
    "create",
    "cross",
    "cube",
    "cume_dist",
    "current",
    "current_catalog",
    "current_date",
    "current_default_transform_group",
    "current_path",
    "current_role",
    "current_row",
    "current_schema",
    "current_time",
    "current_timestamp",
    "current_path",
    "current_role",
    "current_transform_group_for_type",
    "current_user",
    "cursor",
    "cycle",
    "date",
    "day",
    "deallocate",
    "dec",
    "decimal",
    "decfloat",
    "declare",
    "default",
    "define",
    "delete",
    "dense_rank",
    "deref",
    "describe",
    "deterministic",
    "disconnect",
    "distinct",
    "double",
    "drop",
    "dynamic",
    "each",
    "element",
    "else",
    "empty",
    "end",
    "end_frame",
    "end_partition",
    "end-exec",
    "equals",
    "escape",
    "every",
    "except",
    "exec",
    "execute",
    "exists",
    "exp",
    "external",
    "extract",
    "false",
    "fetch",
    "filter",
    "first_value",
    "float",
    "floor",
    "for",
    "foreign",
    "frame_row",
    "free",
    "from",
    "full",
    "function",
    "fusion",
    "get",
    "global",
    "grant",
    "group",
    "grouping",
    "groups",
    "having",
    "hold",
    "hour",
    "identity",
    "in",
    "indicator",
    "initial",
    "inner",
    "inout",
    "insensitive",
    "insert",
    "int",
    "integer",
    "intersect",
    "intersection",
    "interval",
    "into",
    "is",
    "join",
    "json_array",
    "json_arrayagg",
    "json_exists",
    "json_object",
    "json_objectagg",
    "json_query",
    "json_table",
    "json_table_primitive",
    "json_value",
    "lag",
    "language",
    "large",
    "last_value",
    "lateral",
    "lead",
    "leading",
    "left",
    "like",
    "like_regex",
    "listagg",
    "ln",
    "local",
    "localtime",
    "localtimestamp",
    "log",
    "log10",
    "lower",
    "match",
    "match_number",
    "match_recognize",
    "matches",
    "max",
    "member",
    "merge",
    "method",
    "min",
    "minute",
    "mod",
    "modifies",
    "module",
    "month",
    "multiset",
    "national",
    "natural",
    "nchar",
    "nclob",
    "new",
    "no",
    "none",
    "normalize",
    "not",
    "nth_value",
    "ntile",
    "null",
    "nullif",
    "numeric",
    "octet_length",
    "occurrences_regex",
    "of",
    "offset",
    "old",
    "omit",
    "on",
    "one",
    "only",
    "open",
    "or",
    "order",
    "out",
    "outer",
    "over",
    "overlaps",
    "overlay",
    "parameter",
    "partition",
    "pattern",
    "per",
    "percent",
    "percent_rank",
    "percentile_cont",
    "percentile_disc",
    "period",
    "portion",
    "position",
    "position_regex",
    "power",
    "precedes",
    "precision",
    "prepare",
    "primary",
    "procedure",
    "ptf",
    "range",
    "rank",
    "reads",
    "real",
    "recursive",
    "ref",
    "references",
    "referencing",
    "regr_avgx",
    "regr_avgy",
    "regr_count",
    "regr_intercept",
    "regr_r2",
    "regr_slope",
    "regr_sxx",
    "regr_sxy",
    "regr_syy",
    "release",
    "result",
    "return",
    "returns",
    "revoke",
    "right",
    "rollback",
    "rollup",
    "row",
    "row_number",
    "rows",
    "running",
    "savepoint",
    "scope",
    "scroll",
    "search",
    "second",
    "seek",
    "select",
    "sensitive",
    "session_user",
    "set",
    "show",
    "similar",
    "sin",
    "sinh",
    "skip",
    "smallint",
    "some",
    "specific",
    "specifictype",
    "sql",
    "sqlexception",
    "sqlstate",
    "sqlwarning",
    "sqrt",
    "start",
    "static",
    "stddev_pop",
    "stddev_samp",
    "submultiset",
    "subset",
    "substring",
    "substring_regex",
    "succeeds",
    "sum",
    "symmetric",
    "system",
    "system_time",
    "system_user",
    "table",
    "tablesample",
    "tan",
    "tanh",
    "then",
    "time",
    "timestamp",
    "timezone_hour",
    "timezone_minute",
    "to",
    "trailing",
    "translate",
    "translate_regex",
    "translation",
    "treat",
    "trigger",
    "trim",
    "trim_array",
    "true",
    "truncate",
    "uescape",
    "union",
    "unique",
    "unknown",
    "unnest",
    "update",
    "upper",
    "user",
    "using",
    "value",
    "values",
    "value_of",
    "var_pop",
    "var_samp",
    "varbinary",
    "varchar",
    "varying",
    "versioning",
    "when",
    "whenever",
    "where",
    "width_bucket",
    "window",
    "with",
    "within",
    "without",
    "year",
  ];

  // these are reserved words we have identified to be functions
  // and should only be highlighted in a dispatch-like context
  // ie, array_agg(...), etc.
  const RESERVED_FUNCTIONS = [
    "abs",
    "acos",
    "array_agg",
    "asin",
    "atan",
    "avg",
    "cast",
    "ceil",
    "ceiling",
    "coalesce",
    "corr",
    "cos",
    "cosh",
    "count",
    "covar_pop",
    "covar_samp",
    "cume_dist",
    "dense_rank",
    "deref",
    "element",
    "exp",
    "extract",
    "first_value",
    "floor",
    "json_array",
    "json_arrayagg",
    "json_exists",
    "json_object",
    "json_objectagg",
    "json_query",
    "json_table",
    "json_table_primitive",
    "json_value",
    "lag",
    "last_value",
    "lead",
    "listagg",
    "ln",
    "log",
    "log10",
    "lower",
    "max",
    "min",
    "mod",
    "nth_value",
    "ntile",
    "nullif",
    "percent_rank",
    "percentile_cont",
    "percentile_disc",
    "position",
    "position_regex",
    "power",
    "rank",
    "regr_avgx",
    "regr_avgy",
    "regr_count",
    "regr_intercept",
    "regr_r2",
    "regr_slope",
    "regr_sxx",
    "regr_sxy",
    "regr_syy",
    "row_number",
    "sin",
    "sinh",
    "sqrt",
    "stddev_pop",
    "stddev_samp",
    "substring",
    "substring_regex",
    "sum",
    "tan",
    "tanh",
    "translate",
    "translate_regex",
    "treat",
    "trim",
    "trim_array",
    "unnest",
    "upper",
    "value_of",
    "var_pop",
    "var_samp",
    "width_bucket",
  ];

  // these functions can
  const POSSIBLE_WITHOUT_PARENS = [
    "current_catalog",
    "current_date",
    "current_default_transform_group",
    "current_path",
    "current_role",
    "current_schema",
    "current_transform_group_for_type",
    "current_user",
    "session_user",
    "system_time",
    "system_user",
    "current_time",
    "localtime",
    "current_timestamp",
    "localtimestamp"
  ];

  // those exist to boost relevance making these very
  // "SQL like" keyword combos worth +1 extra relevance
  const COMBOS = [
    "create table",
    "insert into",
    "primary key",
    "foreign key",
    "not null",
    "alter table",
    "add constraint",
    "grouping sets",
    "on overflow",
    "character set",
    "respect nulls",
    "ignore nulls",
    "nulls first",
    "nulls last",
    "depth first",
    "breadth first"
  ];

  const FUNCTIONS = RESERVED_FUNCTIONS;

  const KEYWORDS = [
    ...RESERVED_WORDS,
    ...NON_RESERVED_WORDS
  ].filter((keyword) => {
    return !RESERVED_FUNCTIONS.includes(keyword);
  });

  const VARIABLE = {
    scope: "variable",
    match: /@[a-z0-9][a-z0-9_]*/,
  };

  const OPERATOR = {
    scope: "operator",
    match: /[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,
    relevance: 0,
  };

  const FUNCTION_CALL = {
    match: regex.concat(/\b/, regex.either(...FUNCTIONS), /\s*\(/),
    relevance: 0,
    keywords: { built_in: FUNCTIONS }
  };

  // turns a multi-word keyword combo into a regex that doesn't
  // care about extra whitespace etc.
  // input: "START QUERY"
  // output: /\bSTART\s+QUERY\b/
  function kws_to_regex(list) {
    return regex.concat(
      /\b/,
      regex.either(...list.map((kw) => {
        return kw.replace(/\s+/, "\\s+")
      })),
      /\b/
    )
  }

  const MULTI_WORD_KEYWORDS = {
    scope: "keyword",
    match: kws_to_regex(COMBOS),
    relevance: 0,
  };

  // keywords with less than 3 letters are reduced in relevancy
  function reduceRelevancy(list, {
    exceptions, when
  } = {}) {
    const qualifyFn = when;
    exceptions = exceptions || [];
    return list.map((item) => {
      if (item.match(/\|\d+$/) || exceptions.includes(item)) {
        return item;
      } else if (qualifyFn(item)) {
        return `${item}|0`;
      } else {
        return item;
      }
    });
  }

  return {
    name: 'SQL',
    case_insensitive: true,
    // does not include {} or HTML tags `</`
    illegal: /[{}]|<\//,
    keywords: {
      $pattern: /\b[\w\.]+/,
      keyword:
        reduceRelevancy(KEYWORDS, { when: (x) => x.length < 3 }),
      literal: LITERALS,
      type: TYPES,
      built_in: POSSIBLE_WITHOUT_PARENS
    },
    contains: [
      {
        scope: "type",
        match: kws_to_regex(MULTI_WORD_TYPES)
      },
      MULTI_WORD_KEYWORDS,
      FUNCTION_CALL,
      VARIABLE,
      STRING,
      QUOTED_IDENTIFIER,
      hljs.C_NUMBER_MODE,
      hljs.C_BLOCK_COMMENT_MODE,
      COMMENT_MODE,
      OPERATOR
    ]
  };
}// 代码高亮核心（2026-12-27）：只注册首发 12 门语言，纯函数、无 DOM。
// 只用于纯文本预览和 Markdown 明确标注的代码围栏；工具日志/终端输出不在这里猜语言。

/** 单个代码块/文件、任一物理行、一次 Markdown 渲染的 UTF-16 字符上限。 */
const 高亮限额 = Object.freeze({
  单块: 100_000,
  单行: 2_000,
  每轮总量: 200_000
});
const 注册 = [['javascript', javascript$1], ['typescript', typescript], ['json', json], ['bash', bash], ['powershell', powershell], ['python', python], ['css', css], ['xml', xml], ['markdown', markdown], ['yaml', yaml], ['dos', dos], ['sql', sql]];
for (const [名, 文法] of 注册) HighlightJS.registerLanguage(名, 文法);

/** 只读快照，测试据此防误引全量入口。 */
Object.freeze(HighlightJS.listLanguages().slice().sort());
const 扩展表 = new Map(Object.entries({
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'typescript',
  json: 'json',
  jsonc: 'json',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  ps1: 'powershell',
  psm1: 'powershell',
  psd1: 'powershell',
  py: 'python',
  pyw: 'python',
  css: 'css',
  html: 'xml',
  htm: 'xml',
  xml: 'xml',
  svg: 'xml',
  md: 'markdown',
  markdown: 'markdown',
  yml: 'yaml',
  yaml: 'yaml',
  bat: 'dos',
  cmd: 'dos',
  sql: 'sql'
}));
const 别名表 = new Map(Object.entries({
  javascript: 'javascript',
  js: 'javascript',
  jsx: 'javascript',
  node: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  tsx: 'typescript',
  json: 'json',
  jsonc: 'json',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  powershell: 'powershell',
  ps1: 'powershell',
  pwsh: 'powershell',
  posh: 'powershell',
  python: 'python',
  py: 'python',
  python3: 'python',
  css: 'css',
  xml: 'xml',
  html: 'xml',
  svg: 'xml',
  htm: 'xml',
  markdown: 'markdown',
  md: 'markdown',
  yaml: 'yaml',
  yml: 'yaml',
  dos: 'dos',
  bat: 'dos',
  cmd: 'dos',
  batch: 'dos',
  sql: 'sql'
}));

/** 按文件路径最后一个后缀认语言；无后缀、未知后缀或 .jsonl 返回 null。 */
function 按路径认语言(路径) {
  if (typeof 路径 !== 'string') return null;
  const 末段 = 路径.trim().split(/[\\/]/).at(-1) ?? '';
  const 点 = 末段.lastIndexOf('.');
  if (点 <= 0 || 点 === 末段.length - 1) return null;
  return 扩展表.get(末段.slice(点 + 1).toLowerCase()) ?? null;
}

/** 把围栏标注（可带 language- 前缀）归一成白名单语言；未知一律 null。 */
function 按标注认语言(标注) {
  if (typeof 标注 !== 'string') return null;
  const 名 = 标注.trim().toLowerCase().replace(/^language-/, '');
  return 别名表.get(名) ?? null;
}

/**
 * 同步着色一段源码。失败只返回降级原因，不抛错；已着色=false 时调用方必须渲染原文。
 */
function 着色源码(原文, 语言) {
  try {
    if (typeof 语言 !== 'string' || 语言.trim() === '') return {
      已着色: false,
      html: '',
      原因: '无语言'
    };
    const 名 = 按标注认语言(语言);
    if (!名) return {
      已着色: false,
      html: '',
      原因: '未知语言'
    };
    if (typeof 原文 !== 'string') return {
      已着色: false,
      html: '',
      原因: '异常'
    };
    if (原文.trim() === '') return {
      已着色: false,
      html: '',
      原因: '空'
    };
    if (原文.length > 高亮限额.单块) return {
      已着色: false,
      html: '',
      原因: '超长'
    };
    if (原文.split(/\r\n|\n|\r/).some(行 => 行.length > 高亮限额.单行)) {
      return {
        已着色: false,
        html: '',
        原因: '单行过长'
      };
    }
    const 结果 = HighlightJS.highlight(原文, {
      language: 名,
      ignoreIllegals: true
    });
    if (!结果 || typeof 结果.value !== 'string') return {
      已着色: false,
      html: '',
      原因: '异常'
    };
    return {
      已着色: true,
      html: 结果.value,
      原因: ''
    };
  } catch {
    return {
      已着色: false,
      html: '',
      原因: '异常'
    };
  }
}// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
marked.setOptions({
  breaks: true,
  gfm: true
});

// 段落级缓存（2026-12-10 阶段 3A）：同一个字符串只解析一次。
const 缓存$1 = new Map();
const 上限$1 = 400;

// 2026-12-11（第三方审计 P0-2）：渲染前先洗一遍。模型读进来的字不能直接当 HTML 执行。
const 洗干净 = html => purify_default.sanitize(html, {
  USE_PROFILES: {
    html: true
  }
});

/**
 * 工具参数/结果的轻量四色（2026-12-24；2026-12-27 起不再用于 Markdown 围栏）。
 * 工具自由 stdout 不猜语言，这里仍只要注释、字符串、关键字、数字四类；
 * Markdown 明确标注的围栏与工作台源码预览改走 ./高亮.js 的真文法。
 *
 * 安全：所有文本先转义再包 span，转义之前不碰任何标签；
 * 再经 DOMPurify 洗一遍，html 白名单放行 span 和 class。
 */
const 关键字 = ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'new', 'await', 'async', 'import', 'export', 'from', 'default', 'try', 'catch', 'finally', 'throw', 'typeof', 'instanceof', 'null', 'true', 'false', 'this', 'of', 'in', 'break', 'continue', 'switch', 'case', 'do', 'extends', 'super', 'yield', 'delete', 'void', 'static', 'get', 'set'];
const 双 = String.fromCharCode(34);
const 单 = String.fromCharCode(39);
const 反引 = String.fromCharCode(96);
// 四组记号：1 注释 2 字符串 3 关键字 4 数字
// 正则一律用 String.raw 拼：普通字符串字面量会把转义吃掉（\n 变换行、\b 变退格），正则就废了。
// \ 是写文件时的占位符，落地后就是一个反斜杠。
const 引号类 = '[' + 双 + 单 + 反引 + ']';
const 记号源 = [String.raw`(\/\[^\n]*|\/\*[\s\S]*?\*\/)`, '|(' + 引号类 + '[^' + 双 + 单 + 反引 + ']*' + 引号类 + ')', String.raw`|\b(` + 关键字.join('|') + String.raw`)\b|`, String.raw`|\b(\d+(?:\.\d+)?)\b|`].join('');
const 记号 = new RegExp(记号源, 'g');

/** 转义：只放行文本本身。 */
const 转义 = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 一段代码 → 带 span 的 HTML 片段。 */
const 高亮代码$1 = 原文 => {
  const 文 = String(原文 ?? '');
  let 出 = '';
  let 位 = 0;
  for (const m of 文.matchAll(记号)) {
    出 += 转义(文.slice(位, m.index));
    const [全, 注, 串, 键, 数] = m;
    if (注) 出 += '<span class="hl-cmt">' + 转义(注) + '</span>';else if (串) 出 += '<span class="hl-str">' + 转义(串) + '</span>';else if (键) 出 += '<span class="hl-kw">' + 转义(键) + '</span>';else if (数) 出 += '<span class="hl-num">' + 转义(数) + '</span>';else 出 += 转义(全);
    位 = m.index + 全.length;
  }
  出 += 转义(文.slice(位));
  return 出;
};

/** marked 转义过的代码正文 → 原文。单次替换，不会把 &amp;lt; 解码两次。 */
const 解代码实体 = 文 => String(文).replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|#39);/gi, (全, 码) => {
  const 小 = 码.toLowerCase();
  if (小 === 'amp') return '&';
  if (小 === 'lt') return '<';
  if (小 === 'gt') return '>';
  if (小 === 'quot') return '"';
  if (小 === '#39' || 小 === '#x27') return "'";
  if (小.startsWith('#x')) return String.fromCodePoint(parseInt(小.slice(2), 16));
  if (小.startsWith('#')) return String.fromCodePoint(Number(小.slice(1)));
  return 全;
});

/**
 * Markdown 围栏代码块（2026-12-27）：只亮 marked 明确给出 language-xxx 的白名单语言。
 * 未标、未知、超单块/单行/每轮累计上限都原样保留 marked 的转义 HTML，绝不猜语言。
 */
const 高亮代码块 = html => {
  const 额度 = {
    已用: 0
  };
  return String(html).replace(/<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g, (全, 属性, 正文) => {
    const 类 = /class="([^"]*)"/.exec(属性)?.[1] ?? '';
    const 标 = 类.split(/\s+/).find(x => /^language-/i.test(x));
    if (!标) return 全;
    const 语 = 按标注认语言(标);
    if (!语) return 全;
    const 原 = 解代码实体(正文);
    if (原.length > 高亮限额.单块 || 原.length > 高亮限额.每轮总量 - 额度.已用) return 全;
    const 得 = 着色源码(原, 语);
    if (!得.已着色) return 全;
    额度.已用 += 原.length;
    return '<pre><code class="hljs language-' + 语 + '">' + 得.html + '</code></pre>';
  });
};
const 渲染 = 文本 => {
  const 键 = String(文本 ?? '');
  const 有 = 缓存$1.get(键);
  if (有 !== undefined) return 有;
  let 果;
  try {
    果 = {
      __html: 洗干净(高亮代码块(marked.parse(键)))
    };
  } catch {
    // 洗挂了宁可当纯文本，也不要原样塞进去
    果 = {
      __html: 洗干净(键.replace(/[<>&]/g, c => ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;'
      })[c]))
    };
  }
  if (缓存$1.size > 上限$1) 缓存$1.clear();
  缓存$1.set(键, 果);
  return 果;
};var jsxRuntime = {exports: {}};var reactJsxRuntime_production_min = {};/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

var hasRequiredReactJsxRuntime_production_min;

function requireReactJsxRuntime_production_min () {
	if (hasRequiredReactJsxRuntime_production_min) return reactJsxRuntime_production_min;
	hasRequiredReactJsxRuntime_production_min = 1;
var f=requireReact(),k=Symbol.for("react.element"),l=Symbol.for("react.fragment"),m=Object.prototype.hasOwnProperty,n=f.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,p={key:true,ref:true,__self:true,__source:true};
	function q(c,a,g){var b,d={},e=null,h=null;void 0!==g&&(e=""+g);void 0!==a.key&&(e=""+a.key);void 0!==a.ref&&(h=a.ref);for(b in a)m.call(a,b)&&!p.hasOwnProperty(b)&&(d[b]=a[b]);if(c&&c.defaultProps)for(b in a=c.defaultProps,a) void 0===d[b]&&(d[b]=a[b]);return {$$typeof:k,type:c,key:e,ref:h,props:d,_owner:n.current}}reactJsxRuntime_production_min.Fragment=l;reactJsxRuntime_production_min.jsx=q;reactJsxRuntime_production_min.jsxs=q;
	return reactJsxRuntime_production_min;
}var hasRequiredJsxRuntime;

function requireJsxRuntime () {
	if (hasRequiredJsxRuntime) return jsxRuntime.exports;
	hasRequiredJsxRuntime = 1;

	{
	  jsxRuntime.exports = requireReactJsxRuntime_production_min();
	}
	return jsxRuntime.exports;
}var jsxRuntimeExports = requireJsxRuntime();// 界面里的小块（2026-12-01 从 App.jsx 拆出来，第一步：思考块、工具块）
// 拆出来的用处：壳只管布局，卡片自己活着；以后换样式、加挂点都不动主程序。
//
// 2026-12-13 定调「素面」：思考块和工具块改成定调稿里的样子——
// 一条竖线做轴，左边一个 ✓，当中是名字，右边是一小段淡掉的说明。
// 以前是「箭头 + Brain 图标 + 彩色圆点 + Check 图标」四个小图标挤在一行里，
// 一眼过去全是图标，看不出哪条是结论。现在轴 + ✓ 一条线，扫得下去。
function 说明({
  文
}) {
  if (!文) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
    className: "foldms num",
    children: 文
  });
}

/** 那一列 ✓：好了是绿的，错了是红的，在跑是转的。 */
function 勾({
  态
}) {
  if (态 === '跑着') return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
    className: "foldck run",
    "aria-hidden": "true",
    children: "◌"
  });
  if (态 === '错') return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
    className: "foldck bad",
    "aria-hidden": "true",
    children: "✗"
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
    className: "foldck ok",
    "aria-hidden": "true",
    children: "✓"
  });
}

/** 思考：一行标题，点开看全文。跑的时候自动摊开。 */
const 思考块 = /*#__PURE__*/reactExports.memo(function 思考块({
  文本,
  自动开 = false,
  全量 = false
}) {
  // 开合归 use折叠卡 管（2026-12-24）：手动值优先，但「全展开 / 全收起」一变就以它为准。
  const {
    开,
    切换
  } = use折叠卡(自动开 || 全量, 全量);
  const [看全, 设看全] = reactExports.useState(false);
  const 原文 = String(文本 ?? '');
  const 长 = 原文.length;
  // 收起时只露一行（照 DSH 的样子）：取第一句有内容的，截断加省略号
  const 行们 = 原文.split('\n').map(x => x.trim()).filter(x => x !== '');
  const 一句 = 行们[0] ?? '';
  const 摘要 = 一句.length > 34 ? 一句.slice(0, 34) + '…' : 一句;
  // 展开后也不是全铺：先给前 15 行，写明还剩多少（2026-12-24，照 Gemini CLI）
  const 档 = 分档(原文);
  const 给全 = 全量 || 看全;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: "think2",
    open: 开,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      onClick: 切换,
      children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 15,
        className: "foldcaret"
      }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 15,
        className: "foldcaret"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(勾, {
        态: 开 ? '好' : '好'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "foldname",
        children: "思考"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(说明, {
        文: 开 ? 长 + ' 字' : 摘要
      })]
    }), 开 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "think2body",
      children: [给全 ? 原文 : 档.显示, !给全 && 档.还有 > 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        className: "fl-more",
        onClick: () => 设看全(true),
        children: ["还有 ", 档.还有, " 行，点这里看全量"]
      }) : null]
    }) : null]
  });
});

/** 工具：平时一行（✓ + 名字 + 参数摘要），点开看参数和结果。 */
const 工具块 = /*#__PURE__*/reactExports.memo(function 工具块({
  件,
  开审查,
  全量 = false
}) {
  const [看全, 设看全] = reactExports.useState(false);
  const 跑着 = 件.态 === '跑着';
  const 出错 = 件.失败 === true;
  const 参 = String(件.参 ?? '').trim();
  const 摘要 = 参数摘要(参);
  // 审查联动（2026-12-25 · M4）：改了文件的工具卡上直接能点「看改动」。只认 edit_file / write_file。
  const 改路径 = (() => {
    if (件.名 !== 'edit_file' && 件.名 !== 'write_file') return '';
    try {
      const 物 = JSON.parse(参 || '{}');
      return typeof 物?.path === 'string' ? 物.path.trim() : '';
    } catch {
      return '';
    }
  })();
  // 长命令的实时进展（2026-12-22）：命令跑着的时候，那行灰字实时滚。
  // 以前命令是个黑盒——在干什么、走到哪一步、为什么慢，界面一个字都不显示。
  const 进展 = 件.进展 ?? null;
  const 跑着的话 = 跑着 && 进展 && Number(进展.秒) > 0 ? '正在跑 ' + String(进展.参 ?? '').slice(0, 40) + '… 已跑 ' + String(进展.秒) + 's' : '';
  const 出文 = String(件.出 ?? '');
  // 工具回图（2026-12-24）：MCP 截图挂在卡片里直接看，不只是一个「[图片]」占位
  const 图们 = Array.isArray(件.图们) ? 件.图们 : [];
  // 展开后也不全铺：先给前 15 行，写明还剩多少（2026-12-24，照 Gemini CLI 的 15 行）
  const 档 = 分档(出文);
  const 给全 = 全量 || 看全;
  // 失败默认展开（2026-12-24）：失败只让边框变红，等于把最该看的藏起来了
  const {
    开,
    切换
  } = use折叠卡(出错 ? true : 全量, 全量);
  return /*#__PURE__*/jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, {
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
      className: 'tool2' + (跑着 ? ' running' : '') + (出错 ? ' failed' : ''),
      open: 开,
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
        onClick: 切换,
        children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
          size: 12,
          className: "foldcaret"
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
          size: 12,
          className: "foldcaret"
        }), /*#__PURE__*/jsxRuntimeExports.jsx(勾, {
          态: 跑着 ? '跑着' : 出错 ? '错' : '好'
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "foldname",
          children: 件.名
        }), /*#__PURE__*/jsxRuntimeExports.jsx(说明, {
          文: 跑着的话 || (开 ? '' : 摘要)
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "fl-size",
          children: [图们.length > 0 ? '图 ' + 图们.length + ' · ' : '', 量级(出文)]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "tool2body",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "t2label",
          children: "参数"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
          className: "t2pre",
          dangerouslySetInnerHTML: {
            __html: 高亮代码$1(参 || '（无）')
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "t2label",
          children: "结果"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
          className: 't2pre' + (出错 ? ' bad' : ''),
          dangerouslySetInnerHTML: {
            __html: 高亮代码$1(给全 ? 出文 : 档.显示 || (跑着 ? '还在跑……' : '（空）'))
          }
        }), 图们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "t2label",
            children: "图"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "t2imgs",
            children: 图们.map((g, i) => /*#__PURE__*/jsxRuntimeExports.jsx("img", {
              className: "t2img",
              src: 接口('/file?path=' + encodeURIComponent(g.path)),
              alt: "工具图",
              title: g.path
            }, i))
          })]
        }), 改路径 !== '' && 件.失败 !== true && 件.态 !== '跑着' && typeof 开审查 === 'function' ? /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "linkbtn wb-rev-link",
          onClick: () => 开审查(改路径),
          title: '审查改动：' + 改路径,
          children: "看改动"
        }) : null, !给全 && 档.还有 > 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          className: "fl-more",
          onClick: () => 设看全(true),
          children: ["还有 ", 档.还有, " 行，点这里看全量"]
        }) : null]
      })]
    })
  });
});

/**
 * 委派卡（2026-12-24）：派活给子智能体的专属卡片。
 * 为什么单独一张：派活的参数是「一整件活」（任务 + 项目 + 角色名），
 * 跟普通工具的参数（一个路径、一个命令）不是一个形状；
 * 回报也长——子代理的结论 + 可能的「技能候选」尾注。
 * 用普通工具卡的话，长回报会把参数/结果两块撑得很乱，看不出派了什么。
 *
 * 数据来自工具卡本身（名/参/出），不需要额外接口——所以就算后端的
 * kind:'agent' 事件还没到位，这张卡也能画出来。
 */
const 委派块 = /*#__PURE__*/reactExports.memo(function 委派块({
  件,
  开预览,
  全量 = false
}) {
  const [看全, 设看全] = reactExports.useState(false);
  const 出 = String(件.出 ?? '');
  const 参 = String(件.参 ?? '');
  // 参数摘要：任务第一句 + 角色名/项目名
  // 抠任务/抠派给 自己扛得住「参被截断」，不用在这儿判 JSON 能不能解析
  const 派给 = 抠派给(参);
  const 干了 = 抠任务(参);
  // 技能候选：子代理收工自报的「值得沉淀成技能」的那一行
  const 候选行 = 出.split('\n').find(l => l.includes('技能候选'));
  const 是角色 = 件.名 === 'delegate_to_agent';
  const 结论 = 出.replace(/\n\n（技能候选[^）]*）\s*$/, '').trim();
  // 回报也可能很长：同样先给前 15 行（2026-12-24）
  const 档 = 分档(结论);
  const 给全 = 全量 || 看全;
  const 出错 = 件.失败 === true;
  const {
    开,
    切换
  } = use折叠卡(出错 ? true : 全量, 全量);
  // 子代理的过程（2026-12-24）：步骤 + 工具，从 派活过程.js 的仓里读（发送.js 每帧带过来）
  const 过程 = 件.过程 ?? null;
  const 步们 = Array.isArray(过程?.步们) ? 过程.步们 : [];
  const 工具们 = Array.isArray(过程?.工具们) ? 过程.工具们 : [];
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: 'dleg' + (是角色 ? ' role' : ' swarm'),
    open: 开,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      onClick: 切换,
      children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 13,
        className: "foldcaret"
      }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 13,
        className: "foldcaret"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "foldname",
        children: 是角色 ? '派给「' + (派给 || '角色') + '」' : '派给子代理'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: 'dleg-pill' + (件.态 === '跑着' ? ' run' : 出错 ? ' bad' : ''),
        children: 件.态 === '跑着' ? '在跑' : 出错 ? '没成' : '完了'
      }), /*#__PURE__*/jsxRuntimeExports.jsx(说明, {
        文: 开 ? '' : 干了 ? 干了.slice(0, 40) + (干了.length > 40 ? '…' : '') : '在派活…'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "fl-size",
        children: 量级(结论)
      }), 抠用时(出) > 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "fl-size",
        children: ["用了 ", 抠用时(出), " 秒"]
      }) : null]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "dlegbody",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "t2label",
        children: "派的活"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "dleg-task",
        children: 干了 || '（没写任务）'
      }), (步们.length > 0 || 工具们.length > 0) && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "dleg-proc",
        children: [步们.map(s => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: 'dleg-prow' + (s.状态 === '完成' ? ' done' : s.状态 === '跑着' ? ' run' : s.状态 === '没做成' ? ' bad' : ''),
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "dleg-pst",
            children: s.状态 === '完成' ? '✓' : s.状态 === '跑着' ? '●' : s.状态 === '没做成' ? '✗' : '○'
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "dleg-ptx",
            children: [s.序, ". ", s.步]
          }), s.摘要 ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "dleg-psum",
            children: s.摘要
          }) : null]
        }, '步' + s.序)), 工具们.map((t, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: 'dleg-prow tool' + (t.态 === '跑着' ? ' run' : t.失败 ? ' bad' : ' done'),
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "dleg-pst",
            children: t.态 === '跑着' ? '◌' : t.失败 ? '✗' : '✓'
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "dleg-ptx",
            children: t.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "dleg-psum",
            children: 参数摘要(t.参)
          })]
        }, t.id || '工' + i))]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "t2label",
        children: "回报"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: 'dleg-out' + (出错 ? ' bad' : ''),
        children: 给全 ? 结论 : 档.显示 || (件.态 === '跑着' ? '还在跑……' : '（空）')
      }), !给全 && 档.还有 > 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        className: "fl-more",
        onClick: () => 设看全(true),
        children: ["还有 ", 档.还有, " 行，点这里看全量"]
      }) : null, 候选行 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "dleg-cand",
        children: 候选行.trim()
      }), 开预览 && 派给 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "linkbtn",
        style: {
          marginTop: 6
        },
        onClick: () => 开预览('/agents?看=' + encodeURIComponent(派给)),
        children: "看这个角色的施工记录"
      })]
    })]
  });
});

// ---- 第二步搬过来的三张卡（2026-12-01） ----
function 注入块({
  清单
}) {
  const [开, 设开] = reactExports.useState(false);
  if (!清单 || 清单.length === 0) return null;
  const 总字 = 清单.reduce((s, x) => (Number(x.字) || 0) + s, 0);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: "inject",
    open: 开,
    onToggle: e => 设开(e.currentTarget.open),
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 15
      }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 15
      }), /*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
        size: 15
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: "上下文注入"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        style: {
          color: 'var(--dim2)'
        },
        children: [清单.length, " 段 · ", 总字, " 字"]
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "inject-body",
      children: 清单.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
        className: "inject-item",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
            size: 14
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "tag",
            children: x.类
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "nm",
            children: x.名
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "ct",
            children: [x.字, " 字"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "inject-text",
          children: x.文本
        })]
      }, i))
    })]
  });
}
function 心跳块({
  件
}) {
  const 时 = 件.时 ? new Date(件.时).toLocaleTimeString("zh-CN", {
    hour12: false
  }) : "";
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: "heartbeat",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "hbicon",
        children: "♥"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "hbname",
        children: "心跳"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "hbarg",
        children: ["第 ", 件.第几次, " 次 · ", 时]
      }), /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 16,
        className: "chev"
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "hbout",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        children: "这是它自己到点醒的一轮，不是用户叫的。"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        children: 件.余额 === null || 件.余额 === undefined ? '' : `余额 ${Number(件.余额).toFixed(2)} 元`
      })]
    })]
  });
}
function 摘要块卡({
  件
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: "summary",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sumicon",
        children: "▤"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sumname",
        children: "摘要"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "sumarg",
        children: [件.日期, " · ", String(件.text ?? "").length, " 字"]
      }), /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 13,
        className: "chev"
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sumout",
      children: 件.text
    })]
  });
}
function 错误卡({
  件,
  重发
}) {
  const 文 = String(件?.text ?? '');
  const 原话 = String(件?.原话 ?? '');
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "errcard",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "errcard-body",
      children: 文
    }), 原话 !== '' && typeof 重发 === 'function' && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "errcard-retry",
      onClick: () => 重发(原话),
      children: "重试"
    })]
  });
}// 外观（2026-12-05 从 App 抽出来的钩子）
// 侧栏宽度、字号、字体三样，都记在浏览器里，改完立刻生效（写 CSS 变量，不动结构）。
const 字体表 = {
  system: '"HarmonyOS Sans SC", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif',
  黑体: '"Microsoft YaHei", "PingFang SC", sans-serif',
  宋体: '"SimSun", "Songti SC", serif',
  楷体: '"KaiTi", "Kaiti SC", serif',
  等宽: 'ui-monospace, Consolas, "Cascadia Mono", monospace'
};
function use外观() {
  // 侧边栏宽度：可拖，记在浏览器里
  // 2026-12-12：默认从 268 收到 232（紧凑档）。老用户浏览器里存着旧的 268，
  // 用版本标记盖掉——不然样式表改了宽度，他那边看着没变。
  // 2026-12-13：232 → 240（字号放大后侧栏跟着放宽一档）。
  const [侧宽, 设侧宽] = reactExports.useState(() => {
    const 旧的 = Number(localStorage.getItem('侧宽')) || 268;
    if (localStorage.getItem('侧宽档') !== 'v3') {
      localStorage.setItem('侧宽档', 'v3');
      localStorage.setItem('侧宽', '240'); // 要写回新值：删了不写，下次加载又弹回 268
      return 240;
    }
    return 旧的;
  });
  const 拖侧栏 = e => {
    e.preventDefault();
    const 起 = e.clientX;
    const 初 = 侧宽;
    const 动 = ev => {
      const 新 = Math.min(460, Math.max(180, 初 + ev.clientX - 起));
      设侧宽(新);
      document.documentElement.style.setProperty('--side', 新 + 'px');
    };
    const 停 = () => {
      document.removeEventListener('mousemove', 动);
      document.removeEventListener('mouseup', 停);
      localStorage.setItem('侧宽', String(Number(document.documentElement.style.getPropertyValue('--side').replace('px', '')) || 268));
    };
    document.addEventListener('mousemove', 动);
    document.addEventListener('mouseup', 停);
  };

  // 字号、字体
  // 2026-12-12：默认从 15 收到 14（用户定的「紧凑」档）。
  // 老用户浏览器里存着旧的 15，这里用一个版本标记把它盖掉——不然改了他那边看着没变。
  // 2026-12-13：14 → 15（用户说「每一个字都太小了」，整体放大一档）。
  const [字号, 设字号] = reactExports.useState(() => {
    const 旧的 = Number(localStorage.getItem('字号')) || 16;
    if (localStorage.getItem('字号档') !== 'v3') {
      localStorage.setItem('字号档', 'v3');
      localStorage.setItem('字号', '15'); // 同样：要写回新值
      return 15;
    }
    return 旧的;
  });
  const [字体, 设字体] = reactExports.useState(() => localStorage.getItem('字体') || 'system');
  reactExports.useEffect(() => {
    document.documentElement.style.setProperty('--fs-chat', 字号 + 'px');
    localStorage.setItem('字号', String(字号));
  }, [字号]);
  reactExports.useEffect(() => {
    document.documentElement.style.setProperty('--font-chat', 字体表[字体] ?? 字体表.system);
    localStorage.setItem('字体', 字体);
  }, [字体]);
  reactExports.useEffect(() => {
    document.documentElement.style.setProperty('--side', 侧宽 + 'px');
  }, [侧宽]);
  return {
    侧宽,
    设侧宽,
    拖侧栏,
    字号,
    设字号,
    字体,
    设字体
  };
}// 界面的静默（2026-12-11）
//
// 浏览器里没有服务端那套日志，所以这里做两件事：
//   1. 控制台留一句，开着开发者工具能看见；
//   2. 同一条报给宿主一次（去重，免得一个循环把服务刷爆）。
//
// 为什么要有：界面原来有四十多处空 catch，出事的时候什么都不留。
// 服务端那条已经有 静默()，界面也得有对应的出口，否则「不许空 catch」这条规矩在界面就落不了地。

const 已报过 = new Set();
function 静默(e, 位置) {
  try {
    const 话 = String(e?.message ?? e ?? '');
    const 标 = String(位置 ?? '') + '｜' + 话;
    console.warn('[静默] ' + String(位置 ?? '') + '：' + 话);
    if (已报过.has(标)) return;
    已报过.add(标);
    void fetch('/ui-error', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        消息: 话,
        栈: String(e?.stack ?? ''),
        地址: String(位置 ?? '')
      })
    }).catch(() => {/* 报错这条路本身失败就算了，不再往上抛 */});
  } catch {/* 静默自己绝不能抛 */}
}// 挂点表（2026-12-01）：界面上的具名位置。插件往名字上挂组件，壳只管把挂的东西画出来。
// 这是「以后加功能不改主程序」的第一步。
const 表 = new Map(); // 槽位名 → [组件]
// 服务表（2026-12-03）：插件可以注册「能力」，壳按名字取，不认识具体实现。
const 服务表 = new Map();

/** 注册一个服务（能力）。返回卸下来的函数。 */
function 注册服务(名, 东西) {
  服务表.set(名, 东西);
  return () => 服务表.delete(名);
}

/** 卸掉一个服务。 */
function 卸服务(名) {
  服务表.delete(名);
}

/** 取一个服务；没有就返回 null（插件没装/装挂了）。 */
function 取服务(名) {
  return 服务表.get(名) ?? null;
}
const 听众 = new Set();

/** 往一个槽位挂组件。返回一个「卸下来」的函数。 */
function 挂(槽位, 组件) {
  const 列 = 表.get(槽位) ?? [];
  列.push(组件);
  表.set(槽位, 列);
  通知$2();
  return () => {
    const 现 = (表.get(槽位) ?? []).filter(x => x !== 组件);
    表.set(槽位, 现);
    通知$2();
  };
}

/** 列出某个槽位挂了什么（给壳用）。 */
function 挂了什么(槽位) {
  return 表.get(槽位) ?? [];
}
function 通知$2() {
  for (const f of 听众) {
    try {
      f();
    } catch (e) {
      静默(e, '挂点');
    }
  }
}

/** 壳里的槽位：把挂在这个名字上的组件都画出来。 */
function 槽位({
  名,
  外class = '',
  传 = {}
}) {
  const [, 设版] = reactExports.useState(0);
  reactExports.useEffect(() => {
    const f = () => 设版(n => n + 1);
    听众.add(f);
    return () => 听众.delete(f);
  }, []);
  const 们 = 挂了什么(名);
  if (们.length === 0) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: 'slot ' + 外class,
    "data-slot": 名,
    children: 们.map((C, i) => /*#__PURE__*/jsxRuntimeExports.jsx(C, {
      ...传
    }, i))
  });
}// 状态仓（2026-12-12）：全界面共用的数据只取一次。
//
// 为什么要有：原来 45 处 fetch 各取各的，/models、/ui-plugin 清单、/kernel、/sandbox
// 这几份数据都被两三处重复取；余额、用量、模型徽标、切完页签的状态因此对不上。
// 这里只做三件事：同一个键并发只发一个请求（去重）、拿到就广播（谁在看谁跟着变）、
// 改完能作废重取（别人自动跟上）。
//
// 这个文件不依赖 React、也不碰浏览器全局，所以能直接进 node --test。

/** 键 → { 快照, 承诺 }。快照每次写都换新对象，读的人靠引用判断变没变。 */
const 仓$1 = new Map();
const 订户 = new Set();

/** 没取过的键统一回这个（引用稳定，读的人不会白渲染）。 */
const 空快照 = Object.freeze({
  数据: null,
  错: null,
  加载中: false,
  时刻: 0
});
function 通知$1() {
  for (const 回调 of 订户) 回调();
}
function 条$1(键) {
  let t = 仓$1.get(键);
  if (t === undefined) {
    t = {
      快照: 空快照,
      承诺: null
    };
    仓$1.set(键, t);
  }
  return t;
}

/** 订阅：状态变了就回调（useSyncExternalStore 要的就是这个形状）。 */
function 订阅(回调) {
  订户.add(回调);
  return () => {
    订户.delete(回调);
  };
}

/** 读：当前快照。 */
function 读(键) {
  return 仓$1.get(键)?.快照 ?? 空快照;
}

/** 写：合并补丁，换一个新快照，通知所有订户。 */
function 写(键, 补丁) {
  const t = 条$1(键);
  t.快照 = {
    ...t.快照,
    ...补丁
  };
  通知$1();
  return t.快照;
}

/** 作废：下次有人要就重取。 */
function 作废(键) {
  写(键, {
    时刻: 0
  });
}

/**
 * 载入：这个键的数据还没有、或者已经作废 / 过了保鲜期，就用 取数 去拿。
 *
 * 同一时刻同一个键只发一个请求，后来的搭同一班车——这就是「只取一次」。
 *
 * @param {string} 键
 * @param {() => Promise<any>} 取数
 * @param {{强制?: boolean, 保鲜?: number}} 选项 保鲜：多少毫秒内不重取；0 = 取过就不再自动重取
 * @returns {Promise<any>} 这次拿到的数据
 */
function 载入(键, 取数, 选项 = {}) {
  const t = 条$1(键);
  const 强制 = 选项.强制 === true;
  const 保鲜 = Number(选项.保鲜 ?? 0);
  if (!强制) {
    if (t.承诺 !== null) return t.承诺; // 有人正在取：搭车
    if (t.快照.时刻 > 0) {
      if (保鲜 === 0) return Promise.resolve(t.快照.数据); // 取过了：不自动重取
      if (Date.now() - t.快照.时刻 < 保鲜) return Promise.resolve(t.快照.数据);
    }
  }
  写(键, {
    加载中: true
  });
  const 承诺 = (async () => {
    try {
      const 数据 = await 取数();
      写(键, {
        数据,
        错: null,
        时刻: Date.now()
      });
      return 数据;
    } catch (e) {
      写(键, {
        错: e
      });
      throw e;
    } finally {
      if (t.承诺 === 承诺) t.承诺 = null;
      写(键, {
        加载中: false
      });
    }
  })();
  t.承诺 = 承诺;
  return 承诺;
}

/**
 * 起一个轮询：每 毫秒 取一次数。返回一个「停」函数。
 *
 * 为什么要有（2027-01-01）：有些数得自己会动——侧栏的「对话/记忆」数的是当前会话，
 * 换会话、聊完一轮都会变。以前只在挂载时取一次，那个数就一直停在那儿（曾经停在 0）。
 * 放这儿是为了能单测：这个文件不依赖 React。
 *
 * @param {number} 毫秒 间隔；小于等于 0 等于不轮询
 * @param {() => any} 取数 每次要做的事
 * @returns {() => void} 停
 */
function 起轮询(毫秒, 取数) {
  const 间隔 = Number(毫秒 ?? 0);
  if (间隔 <= 0 || typeof 取数 !== 'function') return () => {};
  const 表 = setInterval(() => {
    取数();
  }, 间隔);
  return () => clearInterval(表);
}// 状态层（2026-12-12）：React 那边的口子。
// 核心逻辑在 状态仓.js（不依赖 React，能单测）；这里只做三件事：
//   · 把「键 + 地址」变成一个 hook；
//   · 默认用 fetch 取 JSON；
//   · 出错走 静默，不让一个取数失败把整块界面带走。


/** 默认取数器：取 JSON；不 ok 就抛，让仓记下错。 */
async function 取JSON(地址) {
  const r = await fetch(接口(地址));
  if (!r.ok) throw new Error(地址 + ' 回了 ' + r.status);
  return r.json();
}

/** 取一次（不订阅）：给「我要马上拿到」的地方用，比如启动时、点刷新。 */
function 取一次(键, 地址, 选项) {
  return 载入(键, () => 取JSON(地址), 选项).catch(e => {
    静默(e, '状态层-' + 键);
    return null;
  });
}

/**
 * 用数据：同一个键全界面只取一次；谁改了作废一下，看着它的人自动跟着变。
 *
 * @param {string} 键 仓里的键，比如 '模型表'
 * @param {string} 地址 相对接口地址，比如 '/models'
 * @param {{保鲜?: number, 依赖?: any, 轮询?: number}} 选项 保鲜：多少毫秒内不重取；依赖：变了就重取；轮询：多少毫秒自己取一次（0 = 不轮询）
 * @returns {{数据:any, 错:Error|null, 加载中:boolean, 时刻:number, 重取:() => Promise<any>}}
 */
function 用数据(键, 地址, 选项 = {}) {
  const 快照 = reactExports.useSyncExternalStore(订阅, () => 读(键));
  const 保鲜 = Number(选项.保鲜 ?? 0);
  const 依赖 = 选项.依赖 ?? '';
  const 轮询 = Number(选项.轮询 ?? 0);
  reactExports.useEffect(() => {
    取一次(键, 地址, {
      保鲜
    });
  }, [键, 地址, 保鲜, 依赖]);

  // 轮询（2027-01-01）：有些数得自己会动。侧栏的「对话/记忆」数的是当前会话——
  // 换会话、聊完一轮都会变。以前只在挂载时取一次，那个数就一直停在那儿（曾经停在 0）。
  // 别的页面（右栏、顶栏）早就会动了，侧栏这条是漏网的。
  reactExports.useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return undefined;
    return 起轮询(轮询, () => {
      取一次(键, 地址, {
        保鲜
      });
    });
  }, [键, 地址, 保鲜, 轮询]);
  const 重取 = reactExports.useCallback(() => 取一次(键, 地址, {
    强制: true
  }), [键, 地址]);
  return {
    ...快照,
    重取
  };
}

/** 写数据：已经知道结果了（比如刚改完），直接放进仓里，别人立刻跟着变。 */
function 写数据(键, 数据) {
  return 写(键, {
    数据,
    错: null,
    时刻: Date.now()
  });
}

/** 作废数据：下次有人要就重取。 */
function 作废数据(键) {
  作废(键);
}// 侧栏（2026-12-01 从 App.jsx 拆出来）：只管画，状态全由壳传进来。
// 以后要往侧栏加东西，先看这儿有没有位置，没有再回壳里加槽位。
//
// 2026-12-13 定调「素面」：照定调稿重排——
//   品牌行 → 新会话 → 「日常」组（对话/记忆/人格/待办）→「系统」组（插件/内核/设置）
//   每行右边一个数字（有多少条），选中的是白底，不是蓝底。
// 用户原话：「我比较喜欢这个素面的侧栏」。
// 排布原则：结构靠留白和发丝线承载，不靠框。
function 一行({
  名,
  数字,
  在,
  点
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
    className: 'navitem' + (在 ? ' on' : ''),
    onClick: 点,
    title: 名,
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "grow",
      children: 名
    }), 数字 !== null && 数字 !== undefined && 数字 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "n num",
      children: 数字
    }) : null]
  });
}
function 侧栏({
  忙,
  版本,
  开新会话,
  页,
  设页,
  会话们,
  当前号,
  切到会话,
  改名会话,
  归档会话,
  拖侧栏,
  状态,
  当前模型
}) {
  const 未归档 = 会话们.filter(s => !s.归档);
  // 各页的条数：现算的，宿主那边一改就跟着变。
  // 轮询 5 秒、跟着会话号走（2027-01-01 修）：以前只在挂载时取一次，
  // 换会话、聊完一轮都不重取——那个数就一直停着（当前会话是空会话时就更是 0）。
  const {
    数据: 计数
  } = 用数据('侧栏计数', '/counts', {
    保鲜: 2000,
    轮询: 5000,
    依赖: 当前号
  });
  const 数 = 计数?.数 ?? {};
  return /*#__PURE__*/jsxRuntimeExports.jsxs("aside", {
    className: "side",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "grip",
      onMouseDown: 拖侧栏,
      title: "拖动调宽"
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "brand",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: 'dot' + (忙 ? '' : ' off')
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: "长命"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "ver",
        children: 版本
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "iconbtn",
        style: {
          marginLeft: 'auto'
        },
        title: "重新加载页面（F5 在壳里不管用）",
        onClick: () => {
          try {
            location.reload();
          } catch (e) {
            静默(e, '部件-侧栏');
          }
        },
        children: /*#__PURE__*/jsxRuntimeExports.jsx(RefreshCw, {
          size: 16
        })
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "newbtn",
      onClick: 开新会话,
      children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: "＋ 新会话"
      })
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sect",
      children: "日常"
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "nav",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "对话",
        数字: 数.对话,
        在: 页 === 'chat',
        点: () => 设页('chat')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "记忆",
        数字: 数.记忆,
        在: 页 === 'memory',
        点: () => 设页('memory')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "人格",
        数字: 数.人格,
        在: 页 === 'persona',
        点: () => 设页('persona')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "团队",
        在: 页 === 'agents',
        点: () => 设页('agents')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "项目",
        在: 页 === 'projects',
        点: () => 设页('projects')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "技能",
        在: 页 === 'skills',
        点: () => 设页('skills')
      })]
    }), 未归档.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sect",
        children: "会话"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "nav",
        style: {
          maxHeight: 240,
          overflowY: 'auto'
        },
        children: 未归档.map(s => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: 'sess' + (s.号 === 当前号 ? ' on' : ''),
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
            className: "sessbtn",
            onClick: () => 切到会话(s.号),
            title: s.标题,
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "grow",
              children: s.标题
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "badge num",
              children: s.条
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "sessops",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
              title: "改名",
              onClick: () => 改名会话(s),
              children: /*#__PURE__*/jsxRuntimeExports.jsx(PencilIcon, {})
            }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
              title: "归档",
              onClick: () => 归档会话(s, true),
              children: /*#__PURE__*/jsxRuntimeExports.jsx(ArchiveIcon, {})
            })]
          })]
        }, s.号))
      })]
    }), 会话们.some(s => s.归档) && /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
      className: "arch",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("summary", {
        children: /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          children: ["已归档 ", 会话们.filter(s => s.归档).length]
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "nav",
        style: {
          maxHeight: 200,
          overflowY: 'auto'
        },
        children: 会话们.filter(s => s.归档).map(s => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "sess",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "sessbtn",
            onClick: () => 切到会话(s.号),
            title: s.标题,
            children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "grow",
              style: {
                color: 'var(--dim2)'
              },
              children: s.标题
            })
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sessops",
            children: /*#__PURE__*/jsxRuntimeExports.jsx("button", {
              title: "取回",
              onClick: () => 归档会话(s, false),
              children: /*#__PURE__*/jsxRuntimeExports.jsx(UndoIcon, {})
            })
          })]
        }, s.号))
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sect",
      children: "系统"
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "nav",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "插件",
        数字: 数.插件,
        在: 页 === 'plugins',
        点: () => 设页('plugins')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "内核",
        数字: 数.内核,
        在: 页 === 'kernel',
        点: () => 设页('kernel')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "提示词",
        在: 页 === 'prompts',
        点: () => 设页('prompts')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "检查点",
        在: 页 === 'checkpoints',
        点: () => 设页('checkpoints')
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一行, {
        名: "设置",
        在: 页 === 'settings',
        点: () => 设页('settings')
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx(槽位, {
      名: "侧栏底部",
      外class: "sidebar-slot"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "bottom",
      children: "本地跑着，家在这台机器上。"
    })]
  });
}

// 会话那几个小图标：直接用 lucide，但单独包一层，免得每次都写 import 一长串。
function PencilIcon() {
  return /*#__PURE__*/jsxRuntimeExports.jsx("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("path", {
      d: "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"
    })
  });
}
function ArchiveIcon() {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("rect", {
      width: "20",
      height: "5",
      x: "2",
      y: "3",
      rx: "1"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("path", {
      d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("path", {
      d: "M10 12h4"
    })]
  });
}
function UndoIcon() {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("path", {
      d: "M3 7v6h6"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("path", {
      d: "M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"
    })]
  });
}// 状态右栏（2026-12-13 定调「素面」第 2 步）
// 常驻在对话页右边的一条窄栏。回答用户随时会问的那几件事：
// 它现在在干什么、跑在哪一档、今天花了多少、还悬着什么。
// 数据走 /rail 一次取全（后端那条路由跟 /sandbox、/plugin-tier 同源）。
//
// 排版照定调稿：每块上面一条发丝线，块标题小而淡，
// 数字用大号等宽体摆在那儿，一眼扫得下去。
const 档名 = {
  'read-only': '仅可查看',
  'workspace-write': '工作区内修改',
  full: '完全权限'
};

/** 秒数摆成 m:ss（定调稿里是「1:12」）。 */
function 时长$2(秒) {
  const n = Math.max(0, Math.round(Number(秒) || 0));
  const 分 = Math.floor(n / 60);
  const 余 = n % 60;
  return 分 + ':' + String(余).padStart(2, '0');
}

/** 一行「名 —— 值」。右栏里到处是这个。 */
function 行$1({
  名,
  值,
  弱,
  好
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "railkv",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "k",
      children: 名
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: 'v' + (弱 ? ' weak' : 好 ? ' ok' : ''),
      children: 值
    })]
  });
}

/** 块标题。定调稿里是 11px 的淡字。 */
function 头({
  文
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "railh",
    children: 文
  });
}

/** 发丝线。定调稿里每一块之间都有一条。 */
function 线() {
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "railhr"
  });
}

/** 下次醒还有多久（心跳自己定的时刻，活的）。 */
function 醒文本(毫秒) {
  const n = Number(毫秒 ?? 0);
  if (!n) return '没定';
  const 差 = Math.round((n - Date.now()) / 60000);
  if (差 <= 0) return '该醒了';
  if (差 < 60) return '还有 ' + 差 + ' 分钟';
  const d = new Date(n);
  const p = v => String(v).padStart(2, '0');
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ' 醒';
}

/** 刚才那句话是什么时候说的。
 * 右栏每五秒拉一次，所以这个「几分钟前」自己会走。
 */
function 相对时间(毫秒) {
  const n = Number(毫秒 ?? 0);
  if (!n) return '不知何时';
  const 差 = Date.now() - n;
  if (差 < 60000) return '刚刚';
  const 分 = Math.floor(差 / 60000);
  if (分 < 60) return 分 + ' 分钟前';
  const 时 = Math.floor(分 / 60);
  if (时 < 24) return 时 + ' 小时前';
  const d = new Date(n);
  return d.getMonth() + 1 + '-' + String(d.getDate()).padStart(2, '0');
}

/** 今日归档里新增了几条。 */
function 今日块({
  今日
}) {
  if (!今日) return null;
  const 归档 = Number(今日.归档 ?? 0);
  const 说了 = Number(今日.说了 ?? 0);
  const 心跳次数 = Number(今日.心跳次数 ?? 0);
  const 下次醒 = Number(今日.下次醒 ?? 0);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    children: [/*#__PURE__*/jsxRuntimeExports.jsx(头, {
      文: "今日"
    }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
      名: "说了",
      值: 说了 + ' 句'
    }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
      名: "心跳",
      值: 心跳次数 + ' 次'
    }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
      名: "归档",
      值: 归档 + ' 条'
    }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
      名: "下次醒",
      值: 醒文本(下次醒)
    })]
  });
}

/** 待办：不是打勾清单——字段是「标题 / 卡在哪 / 下一步 / 截止」。 */
function 待办块({
  待办们
}) {
  // 折叠状态放这儿，不放外头——外头那个函数看不到。
  const [全开, 设全开] = reactExports.useState(false);
  if (!Array.isArray(待办们) || 待办们.length === 0) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    children: [/*#__PURE__*/jsxRuntimeExports.jsx(头, {
      文: '待办 · ' + 待办们.length
    }), 待办们.slice(0, 全开 ? 待办们.length : 3).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "railtodo",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "td-h",
        children: x.标题
      }), x.卡在哪 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "td-w",
        children: x.卡在哪
      }), x.下一步 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "td-n",
        children: x.下一步
      }), x.截止 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "td-d",
        children: x.截止
      })]
    }, i)), !全开 && 待办们.length > 3 && /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      className: "td-more",
      onClick: () => 设全开(true),
      children: ["还有 ", 待办们.length - 3, " 条 · 展开"]
    }), 全开 && 待办们.length > 3 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "td-more",
      onClick: () => 设全开(false),
      children: "收起"
    })]
  });
}
function 右栏({
  忙,
  状态,
  用量,
  页
}) {
  const {
    数据
  } = 用数据('右栏', '/rail', {
    保鲜: 5000
  });
  // 右栏得自己会动（2026-12-13）：以前只在进页面时取一次，数字全是死的——
  // 「0:00 这一轮」永远停在那儿。每 5 秒取一次，这一轮秒数、说了几句、归档几条都会跟着变。
  reactExports.useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return;
    const 表 = setInterval(() => {
      取一次('右栏', '/rail', {
        保鲜: 0
      });
    }, 5000);
    return () => clearInterval(表);
  }, []);
  // 朗读状态（2026-12-13）：语音插件在 Electron 的渲染进程里，把状态挂在 window 上。
  const [念着, 设念着] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const 看 = () => {
      try {
        设念着(globalThis.__念状态?.()?.在念 === true);
      } catch (e) {
        设念着(false);
      }
    };
    看();
    const 表 = setInterval(看, 1000);
    return () => clearInterval(表);
  }, []);
  // 上下文用量走共享状态（跟底部那颗气泡同一份，别自己再算一遍）。
  const {
    数据: 用量数
  } = 用数据('上下文用量', '/usage');
  const [近话, 设近话] = reactExports.useState([]);
  // 最近说过的话：真·对话记录最近三句（2026-12-13）。
  // 以前读的是记忆时间线，停在 12-07 不动——那是「记忆」，不是「刚才说过的话」。
  const 拉话 = reactExports.useCallback(async () => {
    try {
      const r = await fetch(接口('/recent-sayings'));
      if (!r.ok) return;
      const d = await r.json();
      if (d.ok === true) 设近话(d.条 ?? []);
    } catch (e) {
      静默(e, '右栏');
    }
  }, []);
  // 最近说过：以前只拉一次，等于死的（2026-12-13）。跟右栏一个节奏，五秒一次。
  reactExports.useEffect(() => {
    拉话();
    const 表 = setInterval(拉话, 5000);
    return () => clearInterval(表);
  }, [拉话]);
  const 沙 = 数据?.沙箱 ?? null;
  const 插件档 = String(数据?.插件档 ?? '');
  const 命令行档 = String(数据?.命令行档 ?? '');
  const 缺口们 = Array.isArray(数据?.缺口) ? 数据.缺口 : [];
  const 本轮 = 数据?.本轮 ?? {
    在跑: false,
    秒: 0,
    上一轮秒: 0
  };
  // 跑着就显示这一轮（秒数会动），闲着就显示上一轮跑了多久——
  // 不再显示一个永远不动的 0:00。
  const 本轮秒 = 本轮.在跑 === true ? Number(本轮.秒 ?? 0) : Number(本轮.上一轮秒 ?? 0);
  const 窗口 = Number(用量数?.窗口) || 1000000;
  const 上下文 = Number(用量数?.已用) || Number(用量?.上下文) || 0;
  const 占比 = 窗口 > 0 ? Math.min(100, Math.round(上下文 / 窗口 * 100)) : null;
  const 档文字 = 沙 ? 沙.开 === false ? '完全权限' : 档名[沙.模式] ?? 沙.模式 : '';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("aside", {
    className: "rail",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "railtop",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "railname",
        children: "长命"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "railsep",
        children: "·"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "railstate",
        children: 忙 ? 状态 || '在忙' : '空闲'
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "railstat",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "big num",
          children: 时长$2(本轮秒)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "lab",
          children: 本轮.在跑 === true ? '这一轮' : '上一轮'
        })]
      })
    }), /*#__PURE__*/jsxRuntimeExports.jsx(线, {}), 占比 !== null && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(头, {
        文: "上下文"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "railstat",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "big num",
          children: 上下文 >= 10000 ? Math.round(上下文 / 10000) + ' 万' : 上下文
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "lab",
          children: [占比, "%"]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "railmeter",
        children: /*#__PURE__*/jsxRuntimeExports.jsx("i", {
          style: {
            width: 占比 + '%'
          }
        })
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx(线, {}), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(头, {
        文: "档位"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
        名: "沙箱",
        值: 档文字 || '读不到',
        好: !!沙 && 沙.开 !== false,
        弱: !沙 || 沙.开 === false
      }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
        名: "外来代码",
        值: 插件档 || '无外来插件'
      }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
        名: "命令行",
        值: 命令行档 || '没探过',
        好: 命令行档 === '沙箱',
        弱: 命令行档 !== '' && 命令行档 !== '沙箱'
      }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
        名: "这台机器",
        值: 缺口们.length === 0 ? '全好' : '还差 ' + 缺口们.length + ' 件',
        弱: 缺口们.length > 0
      }), /*#__PURE__*/jsxRuntimeExports.jsx(行$1, {
        名: "朗读",
        值: 念着 ? '正在念' : '闲着',
        好: 念着
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx(线, {}), /*#__PURE__*/jsxRuntimeExports.jsx(今日块, {
      今日: 数据?.今日
    }), /*#__PURE__*/jsxRuntimeExports.jsx(线, {}), /*#__PURE__*/jsxRuntimeExports.jsx(待办块, {
      待办们: 数据?.待办们
    }), 近话.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(线, {}), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(头, {
          文: "最近说过"
        }), 近话.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "railquote",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "qd num",
            children: 相对时间(x.时间)
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "qt",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "qw",
              children: x.谁
            }), String(x.文 ?? '').slice(0, 44)]
          })]
        }, i))]
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "railfoot",
      children: 沙?.工作区 ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        children: ["工作区 ", 沙.工作区]
      }) : null
    })]
  });
}// 顶栏（2026-12-24 再定调）：一句话状态 + 状态抽屉开关。
//
// 为什么改（2026-12-13 那一版）：模型、沙箱、插件档这些「我现在跑在哪一档」
// 只藏在输入框那一行，用户得往下看才知道。后来搬到顶栏常驻，结果成了三处重复：
// 顶栏一份、输入区一份、右栏一份——想知道跑在哪要扫三遍。
//
// 现在的规矩（2026-12-24）：
//   · 状态只说一句话（忙不忙、上一轮多久）。
//   · 模型和档位回到输入区那一排（那儿能点，是唯一一处）。
//   · 右栏改成抽屉，要看才打开；面板页一律不开。
function 时长$1(秒) {
  const n = Math.max(0, Math.round(Number(秒) || 0));
  const 分 = Math.floor(n / 60);
  const 余 = n % 60;
  return 分 + ':' + String(余).padStart(2, '0');
}
function 顶栏({
  忙,
  状态,
  开状态栏
}) {
  // 上一轮跑了多久：跟右栏同一个接口，但用不同的键——右栏关着的时候，
  // 这一行也得自己会走（抽屉关了，组件卸了，数据不会自己更新）。
  const {
    数据: 轨
  } = 用数据('顶栏轨', '/rail', {
    保鲜: 5000
  });
  reactExports.useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return;
    const 表 = setInterval(() => {
      取一次('顶栏轨', '/rail', {
        保鲜: 1000
      });
    }, 5000);
    return () => clearInterval(表);
  }, []);
  const 本轮 = 轨?.本轮 ?? {
    在跑: false,
    秒: 0,
    上一轮秒: 0
  };
  const 秒 = 本轮.在跑 === true ? Number(本轮.秒 ?? 0) : Number(本轮.上一轮秒 ?? 0);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "topbar",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: 'topdot' + (忙 ? '' : ' off')
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "st",
      children: 忙 ? 状态 || '在忙' : '空闲'
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "sep"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      children: 忙 ? '正在跑这一轮' : 秒 > 0 ? '上一轮跑了 ' + 时长$1(秒) : '还没跑过'
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "sp"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "railbtn",
      onClick: 开状态栏,
      title: "打开状态栏（上下文 / 档位 / 今日）",
      children: "状态"
    })]
  });
}// 新版本提示条（2026-12-13，M5-f 配套）
// 为什么要有：壳里的窗口不会自己刷新。用户手动起宿主、自己开窗口，
// 我这边把包换掉之后，他看到的还是旧界面——上一回就误判成「界面没变化」。
// 这条自己盯：宿主那边的 bundle.js 换了新的，就提示一句「有新界面了，点这里换」。
// 换的动作就是 location.reload()——壳里 F5 不管用，但页面自己 reload 管用
// （侧栏那个刷新按钮就是同一个动作）。
function 本页版本() {
  try {
    const 脚本 = Array.from(document.querySelectorAll('script[src]')).find(x => x.src.includes('bundle.js'));
    if (!脚本) return 0;
    const 问 = 脚本.src.split('?')[1];
    if (!问) return 0;
    const 戳 = 问.split('&').find(x => x.startsWith('v='));
    return 戳 ? Number(戳.slice(2)) || 0 : 0;
  } catch (e) {
    静默(e, '新版本');
    return 0;
  }
}
function 新版本条() {
  const [有新, 设有新] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const 本页 = 本页版本();
    let 停了 = false;
    const 看 = async () => {
      try {
        const r = await fetch(接口('/build'), {
          cache: 'no-store'
        });
        if (!r.ok) return;
        const d = await r.json();
        if (d.ok !== true) return;
        const 服务器 = Number(d.版本) || 0;
        // 服务器那边没版本号（读不到包），就当没有新版本，不乱提示。
        if (服务器 === 0) return;
        // 本页版本是 0（没读到戳）也不提示——宁可漏报，不要误报。
        if (本页 !== 0 && 服务器 !== 本页 && !停了) 设有新(true);
      } catch (e) {
        静默(e, '新版本');
      }
    };
    看();
    const 钟 = setInterval(看, 20000);
    return () => {
      停了 = true;
      clearInterval(钟);
    };
  }, []);
  if (!有新) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "newver",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      children: "有新界面了"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "newverb",
      onClick: () => {
        try {
          location.reload();
        } catch (e) {
          静默(e, '新版本');
        }
      },
      children: "点这里换"
    }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
      className: "newverb ghost",
      onClick: () => 设有新(false),
      title: "先不换",
      children: "稍后"
    })]
  });
}function 模型面板() {
  const [配置, 设配置] = reactExports.useState(null);
  const [话, 设话] = reactExports.useState("");
  const 拉 = reactExports.useCallback(async () => {
    try {
      const r = await fetch(接口('/modelcfg'));
      设配置(await r.json());
    } catch {
      设话("拉不到配置");
    }
  }, []);
  reactExports.useEffect(() => {
    拉();
  }, [拉]);
  if (配置 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "sblock",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc",
      children: "在读配置……"
    })
  });
  const 接口们 = 配置.接口们 ?? [];
  const 改一条 = (i, 键, 值) => {
    const 新 = [...接口们];
    新[i] = {
      ...新[i],
      [键]: 值
    };
    设配置({
      ...配置,
      接口们: 新
    });
  };
  const 存 = async () => {
    try {
      const r = await fetch(接口('/modelcfg/save'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          接口们,
          默认: 配置.默认,
          用途: 配置.用途
        })
      });
      const d = await r.json();
      设话(d.说明 ?? (d.ok ? "存好了" : "没存上"));
      await 拉();
      // 接口清单改动了（默认接口/模型都可能变）：团队页的主脑条作废重取（2026-12-24）。
      作废数据('角色表');
    } catch (e) {
      设话("存不上：" + e.message);
    }
  };
  const 测一条 = async x => {
    设话("在测……");
    try {
      const r = await fetch(接口('/modelcfg/test'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名: x.名,
          地址: x.地址,
          模型: x.模型,
          钥匙: x.钥匙 ?? ''
        })
      });
      const d = await r.json();
      设话((d.ok ? "通了：" : "不通：") + (d.说明 ?? "") + (d.毫秒 ? `（${d.毫秒}ms）` : ""));
    } catch (e) {
      设话("测不了：" + e.message);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "sblock",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "shead",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "shead-t",
        children: "模型接口"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sp"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "linkbtn",
        onClick: () => 设配置({
          ...配置,
          接口们: [...接口们, {
            名: "",
            地址: "",
            模型: "",
            钥匙: ""
          }]
        }),
        children: "＋ 加一条"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "linkbtn",
        onClick: 存,
        children: "保存"
      })]
    }), 接口们.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc",
      children: "还没有接口。点「加一条」，填名字、地址、模型名、钥匙。"
    }), 接口们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sitem",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sfields",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "sinput w1",
          placeholder: "名字",
          value: x.名 ?? "",
          onChange: e => 改一条(i, "名", e.target.value)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "sinput",
          placeholder: "地址，例如 https://api.deepseek.com/v1",
          value: x.地址 ?? "",
          onChange: e => 改一条(i, "地址", e.target.value)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "sinput w2",
          placeholder: "模型名",
          value: x.模型 ?? "",
          onChange: e => 改一条(i, "模型", e.target.value)
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("select", {
          className: "sel",
          value: x.适配器 ?? "",
          onChange: e => 改一条(i, "适配器", e.target.value),
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("option", {
            value: "",
            children: "适配器（自动）"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
            value: "deepseek",
            children: "deepseek"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
            value: "openai",
            children: "openai"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
            value: "普通",
            children: "普通"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
            value: "minimax",
            children: "minimax"
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sfields",
        style: {
          marginTop: 'var(--sp-2)'
        },
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "sinput",
          type: "password",
          placeholder: x.有钥匙 ? `钥匙已存（尾号 ${x.钥匙尾巴}），要换就填新的` : "填钥匙",
          value: x.钥匙 ?? "",
          onChange: e => 改一条(i, "钥匙", e.target.value)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "stoggle",
          onClick: () => 测一条(x),
          children: "测"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "stoggle",
          onClick: () => {
            const 新 = 接口们.filter((_, j) => j !== i);
            设配置({
              ...配置,
              接口们: 新
            });
          },
          children: "删"
        })]
      })]
    }, i)), 话 !== "" && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc",
      style: {
        marginTop: 'var(--sp-3)'
      },
      children: 话
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "shint",
      children: "钥匙只存在本地文件里，不进账本、不进上下文。"
    })]
  });
}
function 设置({
  模型们,
  当前模型,
  换模型,
  清屏,
  字号,
  设字号,
  字体,
  设字体
}) {
  const [日志, 设日志] = reactExports.useState(null);
  const 拉日志 = reactExports.useCallback(async () => {
    try {
      const r = await fetch(接口('/logs?n=60'));
      const d = await r.json();
      设日志((d.行们 ?? []).map(x => {
        // 每行带上本地日期和来源（2026-12-11）：以前只有级别和事情，看不出哪天、谁记的
        const 时 = x.本地 ?? String(x.时 ?? '').replace('T', ' ').slice(0, 19);
        const 源 = x.来源 ? '[' + x.来源 + '] ' : '';
        return `${时} [${x.级}] ${源}${x.事}${x.细?.错误 ? '｜' + x.细.错误 : ''}`;
      }).reverse().join('\n') || '（没有日志）');
    } catch {
      设日志('日志读不到');
    }
  }, []);
  reactExports.useEffect(() => {
    拉日志();
  }, [拉日志]);
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
        className: "pagetitle",
        children: "设置"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(模型面板, {}), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "外观"
          })
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "字体"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v",
            children: /*#__PURE__*/jsxRuntimeExports.jsxs("select", {
              className: "sel",
              value: 字体,
              onChange: e => 设字体(e.target.value),
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: "system",
                children: "系统默认"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: "黑体",
                children: "黑体"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: "宋体",
                children: "宋体"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: "楷体",
                children: "楷体"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: "等宽",
                children: "等宽"
              })]
            })
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "字号"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
              className: "srange",
              type: "range",
              min: "14",
              max: "22",
              step: "1",
              value: 字号,
              onChange: e => 设字号(Number(e.target.value))
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: "srow-v num",
              style: {
                marginLeft: 'var(--sp-3)'
              },
              children: [字号, "px"]
            })]
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "模型"
          })
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "默认模型"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v",
            children: /*#__PURE__*/jsxRuntimeExports.jsx("select", {
              className: "sel",
              value: 当前模型,
              onChange: e => 换模型(e.target.value),
              children: (模型们.length ? 模型们 : [当前模型]).filter(Boolean).map(m => /*#__PURE__*/jsxRuntimeExports.jsx("option", {
                value: m,
                children: m
              }, m))
            })
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "对话"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v",
            children: /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
              className: "linkbtn",
              onClick: 清屏,
              children: [/*#__PURE__*/jsxRuntimeExports.jsx(Trash2, {
                size: 15
              }), "清屏（只清页面）"]
            })
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "日志"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
            className: "linkbtn",
            onClick: 拉日志,
            children: [/*#__PURE__*/jsxRuntimeExports.jsx(RefreshCw, {
              size: 15
            }), "刷新"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "logbox",
          children: 日志 === null ? '正在读……' : 日志
        })]
      })]
    })
  });
}// 交付物（2026-12-24）：把 present 工具的调用从过程流里拎出来，
// 在正文下面单独出「交付物」区（大卡片、图片直接可见）。
// 纯函数，不碰 DOM，能进 node --test。
const 图后缀 = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp']);
function 尾名(路径) {
  const s = String(路径 ?? '');
  const i = Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\'));
  return i >= 0 ? s.slice(i + 1) : s;
}

/** 看文件是哪一型：图 / svg / 网页 / 文 / 件。 */
function 看型(路径) {
  const 名 = 尾名(路径).toLowerCase();
  const 点 = 名.lastIndexOf('.');
  const 尾 = 点 >= 0 ? 名.slice(点 + 1) : '';
  if (图后缀.has(尾)) return '图';
  if (尾 === 'svg') return 'svg';
  if (尾 === 'html' || 尾 === 'htm') return '网页';
  if (尾 === 'md' || 尾 === 'txt' || 尾 === 'json') return '文';
  return '件';
}

/**
 * 从一条消息的 parts 里抠出交付物。
 * 认 present 工具的参（JSON.files）；参缺了或被截断了就从结果文本兜底抠。
 * 同一个路径只留一份；结果里写着「找不到」的标 缺失。
 */
function 抠交付们(parts) {
  const 出 = [];
  const 见过 = new Set();
  for (const p of Array.isArray(parts) ? parts : []) {
    if (p?.type !== 'tool' || String(p?.名 ?? '') !== 'present') continue;
    const 结果 = String(p?.出 ?? '');
    let 文件们 = [];
    try {
      const 参 = JSON.parse(String(p?.参 ?? ''));
      if (Array.isArray(参?.files)) 文件们 = 参.files;
    } catch {
      文件们 = [];
    }
    if (文件们.length === 0) {
      for (const 行 of 结果.split('\n')) {
        const m = 行.match(/^\s*-\s*(.+?)（/);
        if (m) 文件们.push({
          path: m[1].trim()
        });
      }
    }
    for (const f of 文件们) {
      const 路径 = String(f?.path ?? '').trim();
      if (路径 === '' || 见过.has(路径)) continue;
      见过.add(路径);
      const 缺失 = 结果.split('\n').some(l => l.includes(路径) && l.includes('找不到'));
      出.push({
        路径,
        名: 尾名(路径),
        说明: String(f?.description ?? '').trim(),
        型: 看型(路径),
        缺失
      });
    }
  }
  return 出;
}// 滚动跟随（2026-12-25 18:20 重写）：你往上滚，它就不跟了
//
// 病根（用户实测：「它始终在把我往底部拽，我没法正常滑动」）：
// 第一版把「跟不跟」判成「离底 120 像素内就算跟」。你滑上去 60 像素，
// 工具组一展开、屏幕外的消息一排版，视口高度就跟着变——它趁机把你贴回底部。
// 你滑多少都被拽回去，怎么滑都像没滑。是我这一版判据写松了。
//
// 现在的规矩（三条，缺一不可）：
//   1. 你往上滚（滚轮／手指／拖滚动条）→ 立刻不跟，一个像素都不贴。
//      在 wheel 事件里就定下来，不等 scroll 事件——不然同一帧的排版会抢在前面。
//   2. 你刚动过手（250 毫秒内）→ 不贴。同一帧里视口高度变了也照样不碰。
//   3. 只有「本来就在底部」才贴。往下滑回底部那一圈（48 像素）才恢复跟随。
//
// 程序自己贴的底不算「人动了」：ackTop 记的就是程序认下的位置，
// 跟它对不上才当是人在滚。


// 离底多远算「就在底部」。往下滑回这一圈里才恢复跟随。
const 跟阈值 = 48;
// 你刚动过手多久之内不贴底（毫秒）
const 手感窗口 = 250;
function 用滚动跟随(锚点, 可见 = true) {
  const ackTop = reactExports.useRef(0);
  const following = reactExports.useRef(true);
  const 首贴 = reactExports.useRef(false);
  const 盒ref = reactExports.useRef(null);
  const 上次顶 = reactExports.useRef(0);
  const 末次动手 = reactExports.useRef(0);
  const 起点指 = reactExports.useRef(0);
  const 找盒 = reactExports.useCallback(起点 => {
    let el = 起点;
    while (el && el !== document.body) {
      const 可滚 = el.scrollHeight > el.clientHeight + 4;
      if (可滚) return el;
      el = el.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }, []);
  const 贴底 = reactExports.useCallback(盒 => {
    if (!盒) return;
    if (盒.clientHeight <= 0) return; // 藏起来了：量不出位置，别乱写
    盒.scrollTop = 盒.scrollHeight;
    ackTop.current = 盒.scrollTop;
    上次顶.current = 盒.scrollTop;
  }, []);
  reactExports.useEffect(() => {
    const 盒 = 锚点.current ? 找盒(锚点.current) : null;
    if (!盒) return;
    盒ref.current = 盒;
    const 离底 = () => Math.max(0, 盒.scrollHeight - 盒.scrollTop - 盒.clientHeight);
    const 滚动时 = () => {
      // 程序自己贴的底不算「人动了」
      const 认位 = Math.min(ackTop.current, Math.max(0, 盒.scrollHeight - 盒.clientHeight));
      if (Math.abs(盒.scrollTop - 认位) <= 0.5) return;
      const 上 = 盒.scrollTop < 上次顶.current - 2;
      上次顶.current = 盒.scrollTop;
      ackTop.current = 盒.scrollTop;
      if (上) {
        following.current = false;
        return;
      } // 往上滑：立刻不跟
      if (离底() <= 跟阈值) following.current = true; // 滑回底部才恢复
    };
    const 变化 = () => {
      if (!following.current) return; // 你走开了：一个像素都不碰
      if (Date.now() - 末次动手.current < 手感窗口) return; // 你刚动过手：不碰
      贴底(盒);
    };

    // 往上滚：当场就定「不跟」，不等 scroll 事件。
    // 差一点点（还在底部那一圈里）就别停——只是轻轻挪一下而已。
    const 滚轮 = e => {
      末次动手.current = Date.now();
      if (typeof e.deltaY !== 'number' || e.deltaY >= 0) return;
      if (离底() + -e.deltaY > 跟阈值) following.current = false;
    };
    const 触摸起 = e => {
      末次动手.current = Date.now();
      const t = e.touches && e.touches[0];
      if (t) 起点指.current = t.clientY;
    };
    const 触摸动 = e => {
      末次动手.current = Date.now();
      const t = e.touches && e.touches[0];
      if (!t) return;
      // 手指往下拖 = 视口往上走 = 往上读
      if (t.clientY > 起点指.current) following.current = false;
    };
    const 按键 = e => {
      末次动手.current = Date.now();
      if (e.key === 'PageUp' || e.key === 'ArrowUp') following.current = false;
    };
    const 动手 = () => {
      末次动手.current = Date.now();
    };
    盒.addEventListener('scroll', 滚动时, {
      passive: true
    });
    盒.addEventListener('wheel', 滚轮, {
      passive: true
    });
    盒.addEventListener('touchstart', 触摸起, {
      passive: true
    });
    盒.addEventListener('touchmove', 触摸动, {
      passive: true
    });
    盒.addEventListener('keydown', 按键);
    盒.addEventListener('pointerdown', 动手, {
      passive: true
    });
    let 观察 = null;
    if (typeof ResizeObserver === 'function') {
      观察 = new ResizeObserver(变化);
      观察.observe(盒);
      if (盒.firstElementChild) 观察.observe(盒.firstElementChild);
    }

    // 首屏落底：只来一次
    if (!首贴.current) {
      首贴.current = true;
      贴底(盒);
    }
    return () => {
      盒.removeEventListener('scroll', 滚动时);
      盒.removeEventListener('wheel', 滚轮);
      盒.removeEventListener('touchstart', 触摸起);
      盒.removeEventListener('touchmove', 触摸动);
      盒.removeEventListener('keydown', 按键);
      盒.removeEventListener('pointerdown', 动手);
      if (观察) 观察.disconnect();
      if (盒ref.current === 盒) 盒ref.current = null;
    };
  }, [锚点, 找盒, 贴底]);

  // 切页签：藏起来的时候别动它的位置，回来时按刚才的意图接着走。
  const 上次可 = reactExports.useRef(true);
  reactExports.useEffect(() => {
    const 盒 = 盒ref.current;
    if (上次可.current === 可见) return;
    上次可.current = 可见;
    if (!盒 || !可见) return;
    if (following.current) 贴底(盒);else 盒.scrollTop = 上次顶.current;
  }, [可见, 贴底]);
  return {
    强制贴底: reactExports.useCallback(盒 => {
      following.current = true;
      贴底(盒);
    }, [贴底]),
    是否跟随: reactExports.useCallback(() => following.current, [])
  };
}// 效果图切块（2026-12-24）：把正文里的 ```html / ```svg 代码块切出来，
// 让它们以沙箱 iframe 卡片渲染，而不是一坨代码。
// 纯函数（不碰 React/DOM），测试也能直接跑。
const 围栏 = /```[ \t]*(html|htm|svg)[ \t]*\r?\n([\s\S]*?)```/gi;

/** 给独立的 SVG 代码套一层 HTML 文档（居中、白底），供 iframe 直接看。 */
function 包svg文档(码) {
  return '<!doctype html><html><head><meta charset="utf-8"><style>' + 'html,body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;background:white}' + 'svg{max-width:100%;max-height:100%;height:auto;width:auto}' + '</style></head><body>' + String(码 ?? '') + '</body></html>';
}
function 切效果图(文本) {
  const 原文 = String(文本 ?? '');
  const 段们 = [];
  let 位 = 0;
  for (const m of 原文.matchAll(围栏)) {
    if (m.index > 位) 段们.push({
      类: '文',
      文: 原文.slice(位, m.index)
    });
    const 语 = m[1].toLowerCase();
    段们.push({
      类: '图',
      种: 语 === 'svg' ? 'svg' : 'html',
      码: m[2].replace(/\r\n/g, '\n')
    });
    位 = m.index + m[0].length;
  }
  if (位 === 0) return [{
    类: '文',
    文: 原文
  }];
  if (位 < 原文.length) 段们.push({
    类: '文',
    文: 原文.slice(位)
  });
  return 段们;
}// 效果图卡片（2026-12-24）：正文里的 HTML/SVG 代码块 → 沙箱 iframe 直接看效果。
// 安全：sandbox 只给 allow-scripts（不给 allow-same-origin），内容跑在独立源里，
// 拿不到宿主页面、本地存储和接口。默认看效果，可切「看源码」。
const 效果图块 = /*#__PURE__*/reactExports.memo(function 效果图块({
  种,
  码
}) {
  const [看码, 设看码] = reactExports.useState(false);
  const 原文 = String(码 ?? '');
  const 文档 = 种 === 'svg' ? 包svg文档(原文) : 原文;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "fx-card",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "fx-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "fx-tag",
        children: ["效果图 · ", 种 === 'svg' ? 'SVG' : 'HTML']
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "fx-btn",
        onClick: () => 设看码(!看码),
        children: 看码 ? '看效果' : '看源码'
      })]
    }), 看码 ? /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
      className: "fx-code",
      children: 原文
    }) : /*#__PURE__*/jsxRuntimeExports.jsx("iframe", {
      className: "fx-frame",
      title: "效果图",
      sandbox: "allow-scripts",
      srcDoc: 文档,
      loading: "lazy"
    })]
  });
});// 目标卡算账（2026-12-24）
//
// 纯函数：吃一串目标事件，吐目标卡要显示的东西。不做界面活，能直接进 node --test。
//
// 两种来源喂同一种形状的事件：
//   · 正在跑的这一轮：发送.js 收到 kind:'goal' 的 SSE 事件直接塞进来
//   · 刷新后的历史：历史投影.js 把账本里的 目标/开|步|验|收 翻成同样的形状
// 两种来源一个算法，卡片不会「刷新前后不是一个样」。
//
// 事件的段：开（目标 + 验收标准 + 计划）/ 步（开始·完成·没做成）/ 验（任务级验收）/ 收（收工回复）。

/** 一步的四种状态：做完了 / 正在跑 / 没做成 / 还没轮到。 */
const 步态 = {
  完成: '完成',
  跑着: '跑着',
  没做成: '没做成',
  没轮到: '没轮到'
};

/**
 * 事件们 → 目标卡的显示内容。
 * 空数组（或者一个认得的段都没有）回 有:false，界面据此不画卡。
 */
function 算目标(事件们) {
  const 们 = Array.isArray(事件们) ? 事件们 : [];
  const 卡 = {
    有: false,
    目标: '',
    验收标准: '',
    步骤们: [],
    验收: null,
    回复: '',
    完了: false,
    态: '跑着',
    统计: {
      总: 0,
      完成: 0,
      没做成: 0,
      跑着: 0
    }
  };
  const 步表 = new Map();
  for (const e of 们) {
    const 段 = String(e?.段 ?? '');
    if (段 === '开') {
      卡.有 = true;
      卡.目标 = String(e?.目标 ?? '');
      卡.验收标准 = String(e?.验收标准 ?? '');
      const 计划 = Array.isArray(e?.步骤们) ? e.步骤们 : [];
      for (let i = 0; i < 计划.length; i += 1) {
        步表.set(i + 1, {
          序: i + 1,
          步: String(计划[i] ?? ''),
          状态: 步态.没轮到,
          摘要: ''
        });
      }
      continue;
    }
    if (段 === '步') {
      卡.有 = true;
      const 序 = Number(e?.序 ?? 0);
      let 行 = 步表.get(序);
      // 计划里没有这一步（计划封顶 40 之后超出来的）：自己补一行，别把这步丢了
      if (行 === undefined) {
        行 = {
          序,
          步: String(e?.步 ?? ''),
          状态: 步态.没轮到,
          摘要: ''
        };
        步表.set(序, 行);
      }
      if (e?.步) 行.步 = String(e.步);
      const 状态 = String(e?.状态 ?? '');
      if (状态 === '开始') {
        行.状态 = 步态.跑着;
      } else if (状态 === '完成') {
        行.状态 = 步态.完成;
        行.摘要 = String(e?.摘要 ?? '');
      } else if (状态 === '没做成') {
        // 没做成不能画成 ✓：卡上打勾而实际没成，比不显示更糟
        行.状态 = 步态.没做成;
        行.摘要 = String(e?.摘要 ?? '');
      }
      continue;
    }
    if (段 === '验') {
      卡.有 = true;
      卡.验收 = {
        过: e?.过 === true,
        为什么: String(e?.为什么 ?? '')
      };
      continue;
    }
    if (段 === '收') {
      卡.有 = true;
      卡.回复 = String(e?.回复 ?? '');
      卡.完了 = true;
      continue;
    }
  }
  卡.步骤们 = [...步表.values()].sort((a, b) => a.序 - b.序);
  for (const s of 卡.步骤们) {
    卡.统计.总 += 1;
    if (s.状态 === 步态.完成) 卡.统计.完成 += 1;else if (s.状态 === 步态.没做成) 卡.统计.没做成 += 1;else if (s.状态 === 步态.跑着) 卡.统计.跑着 += 1;
  }
  // 整件事的态：还在跑 / 收工了但验收没过 / 收工了
  if (!卡.完了) 卡.态 = '跑着';else if (卡.验收 !== null && 卡.验收.过 !== true) 卡.态 = '没成';else 卡.态 = '完成';
  return 卡;
}

/** 一步的记号：✓ 做完 / ● 正在跑 / ✗ 没做成 / ○ 没轮到。 */
function 步记号(状态) {
  if (状态 === 步态.完成) return '✓';
  if (状态 === 步态.跑着) return '●';
  if (状态 === 步态.没做成) return '✗';
  return '○';
}

/** 底下一行汇总：「做完 2 · 没做成 1 · 共 4 步」。没有的项不写。 */
function 汇总文(统计) {
  const 些 = [];
  if (统计.完成 > 0) 些.push('做完 ' + 统计.完成);
  if (统计.没做成 > 0) 些.push('没做成 ' + 统计.没做成);
  if (统计.跑着 > 0) 些.push('在跑 ' + 统计.跑着);
  些.push('共 ' + 统计.总 + ' 步');
  return 些.join(' · ');
}// 目标卡（2026-12-24）：主脑定目标时，长在对话流里的一条能打勾的进度轨。
//
// 为什么单独一张卡：一轮目标模式跑下来是「拆计划 → 逐步干 → 逐步验收」，
// 中间那些工具卡、思考卡都是过程；用户真正盯着的是「走到第几步、哪步成了」。
// 这张卡不折——它就是这一轮的头，过程和正文都排在它后面。
const 目标块 = /*#__PURE__*/reactExports.memo(function 目标块({
  件
}) {
  const 卡 = 算目标(件?.事件们);
  if (!卡.有) return null;
  const 态class = 卡.态 === '完成' ? 'done' : 卡.态 === '没成' ? 'bad' : 'run';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: 'gl ' + 态class,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "gl-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "gl-dot",
        children: 卡.态 === '完成' ? '✓' : 卡.态 === '没成' ? '✗' : '●'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "gl-title",
        children: 卡.目标 || '（没写目标）'
      })]
    }), 卡.验收标准 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "gl-accept",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "gl-label",
        children: "验收"
      }), 卡.验收标准]
    }), 卡.步骤们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "gl-steps",
      children: 卡.步骤们.map(s => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: 'gl-row' + (s.状态 === 步态.完成 ? ' done' : s.状态 === 步态.跑着 ? ' run' : s.状态 === 步态.没做成 ? ' bad' : ''),
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "gl-st",
          children: 步记号(s.状态)
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "gl-tx",
          children: [s.序, ". ", s.步]
        }), s.摘要 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "gl-sum",
          children: s.摘要
        }) : null]
      }, s.序))
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "gl-foot",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: 汇总文(卡.统计)
      }), 卡.验收 !== null && 卡.验收.过 !== true && 卡.验收.为什么 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "gl-why",
        children: ["验收没过：", 卡.验收.为什么]
      })]
    })]
  });
});// 工具组（2026-12-24）：一组同名工具，一行组头。
//
// 为什么单独一张：一轮下来几十个单行工具卡铺满屏，看着就是一长串噪音。
// 连续的同名工具合成一组，组头给一句人话概括（「读了 3 个文件」），
// 点开才看里面每张卡——展开后是几条能扫的轨，不是一堵墙。
const 工具组块 = /*#__PURE__*/reactExports.memo(function 工具组块({
  组,
  开预览,
  开审查,
  全量 = false
}) {
  // 跑过就一直开着（2026-12-24）：跑着的时候自动展开——
  // 命令的实时进展就在里面那几张卡的摘要行上，不展开就等于没这功能。
  // 跑完也别自己合上：合上了就看不到结果了。
  const 跑过 = reactExports.useRef(false);
  if (组.态 === '跑着') 跑过.current = true;
  const {
    开,
    切换
  } = use折叠卡(跑过.current, 全量);
  const 态 = 组.态;
  const 记号 = 态 === '跑着' ? '◌' : 态 === '失败' ? '✗' : '✓';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
    className: 'pg ' + (态 === '跑着' ? 'run' : 态 === '失败' ? 'bad' : 'done'),
    open: 开,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
      onClick: 切换,
      children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 12,
        className: "foldcaret"
      }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 12,
        className: "foldcaret"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "pg-st",
        children: 记号
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "pg-ti",
        children: 组.标题
      }), 开 ? null : /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "foldms num",
        children: 组.副题
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "fl-size",
        children: 组.数 + ' 次'
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "pg-body",
      children: 组.块们.map((p, i) => /*#__PURE__*/jsxRuntimeExports.jsx(工具块, {
        件: p,
        开预览: 开预览,
        开审查: 开审查,
        全量: 全量
      }, i))
    })]
  });
});// 过程的分组（2026-12-24）
//
// 一轮跑下来几十个单行卡铺满屏，看着就是一长串噪音。
// 收口的办法：把**连续同名**的工具卡合成一组，组头给一句人话概括
//（「读了 3 个文件」），点开才看里面每张卡。
// 为什么只归连续同名的：中间插了别的工具，那两段本来就是两件事，
// 硬并成一句「读了 5 个文件」会骗人。
//
// 纯函数，不做界面活，能直接进 node --test。

/** 工具名 → 人话说法。表里没有的用工具名自己（见 组标题）。 */
const 人话 = {
  read_file: {
    动: '读了',
    量: '个文件'
  },
  write_file: {
    动: '写了',
    量: '个文件'
  },
  edit_file: {
    动: '改了',
    量: '处'
  },
  list_dir: {
    动: '列了',
    量: '个目录'
  },
  find_files: {
    动: '找了',
    量: '个文件'
  },
  search_text: {
    动: '搜了',
    量: '处'
  },
  run_command: {
    动: '跑了',
    量: '条命令'
  },
  run_background: {
    动: '后台起了',
    量: '条命令'
  },
  run_sandbox: {
    动: '在沙箱里跑了',
    量: '次'
  },
  web_search: {
    动: '搜了',
    量: '次网'
  },
  read_web: {
    动: '读了',
    量: '个网页'
  },
  read_document: {
    动: '读了',
    量: '份文档'
  },
  read_audio: {
    动: '听了',
    量: '段音频'
  },
  read_skill: {
    动: '翻了',
    量: '本技能'
  },
  list_skills: {
    动: '列了',
    量: '本技能'
  },
  write_skill: {
    动: '写了',
    量: '本技能'
  },
  recall_memory: {
    动: '翻了',
    量: '条记忆'
  },
  note_judgment: {
    动: '记了',
    量: '条判断'
  },
  review_judgment: {
    动: '过了',
    量: '条判断'
  },
  read_job: {
    动: '取了',
    量: '个后台结果'
  },
  list_jobs: {
    动: '列了',
    量: '条后台任务'
  },
  stop_job: {
    动: '停了',
    量: '条后台任务'
  },
  spawn_task: {
    动: '派了',
    量: '件活'
  },
  delegate_to_agent: {
    动: '派了',
    量: '件活'
  },
  make_agent: {
    动: '建了',
    量: '个角色'
  },
  list_agents: {
    动: '列了',
    量: '个角色'
  },
  make_project: {
    动: '建了',
    量: '个项目'
  },
  list_projects: {
    动: '列了',
    量: '个项目'
  },
  read_project: {
    动: '读了',
    量: '个项目'
  },
  update_project: {
    动: '改了',
    量: '个项目'
  },
  compact_now: {
    动: '压了',
    量: '段'
  },
  distill_now: {
    动: '蒸了',
    量: '遍'
  },
  ask_user: {
    动: '问了',
    量: '句'
  },
  present: {
    动: '递了',
    量: '份'
  },
  speak: {
    动: '念了',
    量: '句'
  },
  watch_video: {
    动: '看了',
    量: '个视频'
  }
};

/** 这个工具有没有人话说法。 */
function 工具说法(名) {
  const 说 = 人话[String(名 ?? '')];
  return 说 === undefined ? null : 说;
}

/**
 * 组头标题：表里有说法就用说法（「读了 3 个文件」），
 * 没有就用工具名自己（「xyz ×3」）——不编一个不像的动词。
 */
function 组标题(名, 数) {
  const 说 = 工具说法(名);
  const n = Math.max(1, Number(数) || 1);
  if (说 === null) return n > 1 ? `${名} ×${n}` : String(名 ?? '');
  return `${说.动} ${n} ${说.量}`;
}

/** 组头副题：前两个工具的参数摘要。 */
function 组副题(工具们) {
  const 摘要们 = (Array.isArray(工具们) ? 工具们 : []).map(p => 参数摘要(p?.参)).filter(x => x !== '');
  if (摘要们.length === 0) return '';
  const 头 = 摘要们.slice(0, 2).join('、');
  return 头.length > 46 ? 头.slice(0, 46) + '…' : 头;
}

/** 一组的状态：有人在跑就算跑着，有人失败就算失败，不然完成。 */
function 组状态(工具们) {
  const 们 = Array.isArray(工具们) ? 工具们 : [];
  if (们.some(p => p?.态 === '跑着')) return '跑着';
  if (们.some(p => p?.失败 === true)) return '失败';
  return '完成';
}

/**
 * 过程块 → 组。
 * 连续的同名工具合成一组；思考块各自一组（它本来就是一行一行的东西，收了就没信息了）。
 * @param {Array<object>} 过程们 parts（think / tool）
 * @returns {Array<object>} 组们 [{ 类型, 块们, 名, 标题, 副题, 态, 数 }]
 */
function 算分组(过程们) {
  const 们 = Array.isArray(过程们) ? 过程们 : [];
  const 组们 = [];
  for (const p of 们) {
    if (p?.type !== 'tool') {
      组们.push({
        类型: '思考',
        块们: [p],
        名: '',
        标题: '',
        副题: '',
        态: '完成',
        数: 1
      });
      continue;
    }
    const 名 = String(p.名 ?? '');
    const 上一 = 组们[组们.length - 1];
    if (上一 !== undefined && 上一.类型 === '工具' && 上一.名 === 名) {
      上一.块们.push(p);
      上一.数 += 1;
      上一.标题 = 组标题(名, 上一.数);
      上一.副题 = 组副题(上一.块们);
      上一.态 = 组状态(上一.块们);
      continue;
    }
    组们.push({
      类型: '工具',
      块们: [p],
      名,
      标题: 组标题(名, 1),
      副题: 组副题([p]),
      态: 组状态([p]),
      数: 1
    });
  }
  return 组们;
}// 行内渲染（2026-12-03）：给「正在写的那一段」用。
// 以前尾巴走 dangerouslySetInnerHTML，每批换一次 innerHTML，浏览器整块重排重画，
// 看着就是闪。改成 React 元素：文字只追加到最后一个文本节点，DOM 不重建。

// 结尾半个标记先不显示（比如刚写了个 ** 还没收尾）
function 稳一下(文本) {
  let t = String(文本 ?? '');
  for (const 记 of ['**', '__', '`']) {
    const 数 = (t.match(new RegExp(记.replace(/[*_`]/g, '\\$&'), 'g')) ?? []).length;
    if (数 % 2 === 1 && t.endsWith(记) === false) {
      // 有落单的开始标记：把最后一个去掉，避免露出来
      const 位 = t.lastIndexOf(记);
      if (位 >= 0 && t.length - 位 < 60) t = t.slice(0, 位) + t.slice(位 + 记.length);
    }
  }
  return t;
}
function 渲染行内(文本) {
  const 段们 = String(文本).split(/\n{2,}/);
  const 出 = [];
  段们.forEach((段, 段号) => {
    if (段号 > 0) 出.push(/*#__PURE__*/reactExports.createElement('br', {
      key: 'br' + 段号
    }));
    const 片 = 稳一下(段).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter(x => x !== '');
    片.forEach((块, i) => {
      const 键 = 'p' + 段号 + '-' + i;
      if (块.startsWith('**') && 块.endsWith('**') && 块.length > 4) {
        出.push(/*#__PURE__*/reactExports.createElement('strong', {
          key: 键
        }, 块.slice(2, -2)));
      } else if (块.startsWith('`') && 块.endsWith('`') && 块.length > 2) {
        出.push(/*#__PURE__*/reactExports.createElement('code', {
          key: 键
        }, 块.slice(1, -1)));
      } else if (块.startsWith('*') && 块.endsWith('*') && 块.length > 2) {
        出.push(/*#__PURE__*/reactExports.createElement('em', {
          key: 键
        }, 块.slice(1, -1)));
      } else {
        const 行们 = 块.split('\n');
        行们.forEach((行, j) => {
          if (j > 0) 出.push(/*#__PURE__*/reactExports.createElement('br', {
            key: 键 + '-br' + j
          }));
          if (行 !== '') 出.push(/*#__PURE__*/reactExports.createElement(reactExports.Fragment, {
            key: 键 + '-' + j
          }, 行));
        });
      }
    });
  });
  return 出;
}// 流式缓冲（2026-12-02）：正文不直接进 React state。
// 社区的共识是「网络层驱动渲染 = 一秒排几十次」。这里先把增量攒在外面，
// 一帧（rAF）只通知一次；只有正在写的那一条订阅它，别的消息一条都不重渲染。
const 听们 = new Set();
let 正文 = '';
let 思考 = '';
// 已取走的长度（2026-12-03）：以前「取走」会把缓冲清空，
// 于是正在写的尾巴每冲一次就归零、又从第一个字重新长——看着就是开头闪。
let 已取文 = 0;
let 已取思 = 0;
let 排了 = false;
const 通知 = () => {
  排了 = false;
  for (const f of 听们) {
    try {
      f();
    } catch (e) {
      静默(e, '流缓冲');
    }
  }
};

// 一帧一次太密：字越多，每帧解析 markdown 越贵，出字就卡（2026-12-03）
// 改成 120 毫秒一批，肉眼几乎看不出差别，解析次数少一个数量级。
// 照 DSH（2026-12-03）：连等三个动画帧再发一次，约 50 毫秒一批。
// 比 120 毫秒定时器跟手，又比每个字发一次省两个数量级。
const 排一次 = () => {
  if (排了) return;
  排了 = true;
  const 帧 = typeof requestAnimationFrame === 'function' ? fn => requestAnimationFrame(fn) : fn => setTimeout(fn, 16);
  帧(() => 帧(() => 帧(() => 通知())));
};
const 流 = {
  订阅(f) {
    听们.add(f);
    return () => 听们.delete(f);
  },
  快照() {
    return 正文;
  },
  思考快照() {
    return 思考;
  },
  写文(增量) {
    if (增量) {
      正文 += String(增量);
      排一次();
    }
  },
  写思(增量) {
    if (增量) {
      思考 += String(增量);
      排一次();
    }
  },
  清空() {
    正文 = '';
    思考 = '';
    已取文 = 0;
    已取思 = 0;
    // 通知订阅者（2026-12-10 阶段 3C）：以前清空不通知，
    // 已经落进消息体的字会继续留在尾巴里再显示一遍，看着就是重复。
    通知();
  },
  取走() {
    // 只返回「还没交给消息体的那一段」，全量留着给尾巴显示
    const 文块 = 正文.slice(已取文);
    const 思块 = 思考.slice(已取思);
    已取文 = 正文.length;
    已取思 = 思考.length;
    return {
      正文: 文块,
      思考: 思块
    };
  }
};// 流式正文（2026-12-03 块级渲染，照 DSH 的路子）
// 思路：把正文按空行切段。已经写完的段落只解析一次、结果缓存在外面；
// 正在写的那一段按纯文本走，120 毫秒才重画一次。这样字越多，开销也不会越来越涨。
const 缓存 = new Map();
const 上限 = 400;
function 拿解析(段) {
  const 有 = 缓存.get(段);
  if (有 !== undefined) return 有;
  const 果 = 渲染(段);
  if (缓存.size > 上限) 缓存.clear();
  缓存.set(段, 果);
  return 果;
}

// 已写完的段落：只有段数变了才重画（每 120 毫秒重画十几个 div 也是开销）
const 稳定段 = /*#__PURE__*/reactExports.memo(function 稳定段({
  段们
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, {
    children: 段们.map((段, i) => /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      dangerouslySetInnerHTML: 拿解析(段)
    }, i))
  });
}, (前, 后) => 前.段们.length === 后.段们.length && 前.段们.every((x, i) => x === 后.段们[i]));
const 流式正文 = /*#__PURE__*/reactExports.memo(function 流式正文({
  文本
}) {
  if (!文本) return null;
  const 段们 = String(文本).split(/\n{2,}/);
  const 尾 = 段们.length > 0 ? 段们[段们.length - 1] : '';
  const 稳定 = 段们.slice(0, Math.max(0, 段们.length - 1));
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "streambox md",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx(稳定段, {
      段们: 稳定
    }), 尾 !== '' &&
    /*#__PURE__*/
    // 尾巴用 React 元素逐字更新（2026-12-03 照 DSH）：
    // 以前 dangerouslySetInnerHTML 每批整块换掉，浏览器整块重排，看着就是闪。
    jsxRuntimeExports.jsx("div", {
      className: "md尾",
      children: 渲染行内(尾)
    })]
  });
});

// 只有「正在写的那一条」会挂这个组件，也就只有它会订阅流缓冲。
// 以前每条消息都订阅，每 120 毫秒整列重渲染一次——整页卡就是这么来的。
const 流尾巴 = /*#__PURE__*/reactExports.memo(function 流尾巴({
  显示,
  并进过程 = false
}) {
  const 文 = reactExports.useSyncExternalStore(流.订阅, 流.快照);
  const 思 = reactExports.useSyncExternalStore(流.订阅, 流.思考快照);
  if (!显示) return null;
  // 过程已经收成一行时（2026-12-24）：流式思考和「在想」都并进那一行动态里，
  // 这里只负责正在写的正文，免得旁边又多一行。
  if (并进过程) return 文 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsx(流式正文, {
    文本: 文
  }) : null;
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [思 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "streambox",
      children: /*#__PURE__*/jsxRuntimeExports.jsx(思考块, {
        文本: 思
      })
    }), 文 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx(流式正文, {
      文本: 文
    }), 文 === '' && 思 === '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "status",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "spin"
      }), "在想"]
    })]
  });
});// 交付物区（2026-12-24）：present 工具标出的本轮产物，从过程流里拎出来，
// 放在正文下面——大卡片、图片直接出图，像主流工作台的「产物」区。
const 交付物区 = /*#__PURE__*/reactExports.memo(function 交付物区({
  件们,
  开预览
}) {
  const 列表 = Array.isArray(件们) ? 件们 : [];
  if (列表.length === 0) return null;
  const 能开 = typeof 开预览 === 'function';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "dlv-wrap",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "dlv-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "dlv-hi",
        children: "交付物"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "dlv-hn",
        children: [列表.length, " 份 · 本轮产物"]
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "dlv-grid",
      children: 列表.map((f, i) => {
        const 是图 = f.型 === '图';
        const 描述 = f.缺失 ? '找不到这个文件' : f.说明 !== '' ? f.说明 : 是图 ? '图片' : f.型 === '网页' ? '网页' : f.型 === 'svg' ? 'SVG' : '文件';
        return /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          type: "button",
          className: 'dlv-card' + (是图 ? ' pic' : '') + (f.缺失 ? ' miss' : ''),
          onClick: () => {
            if (能开 && !f.缺失) 开预览(f.路径);
          },
          disabled: !能开 || f.缺失,
          title: f.路径,
          children: [是图 && !f.缺失 && /*#__PURE__*/jsxRuntimeExports.jsx("img", {
            className: "dlv-pic",
            src: 接口('/file?path=' + encodeURIComponent(f.路径)),
            alt: f.名,
            loading: "lazy"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "dlv-meta",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "dlv-ico",
              children: 是图 ? /*#__PURE__*/jsxRuntimeExports.jsx(Image, {
                size: 20
              }) : /*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
                size: 20
              })
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: "dlv-txt",
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                className: "dlv-name",
                children: f.名
              }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                className: "dlv-desc",
                children: 描述
              })]
            }), !f.缺失 && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "dlv-open",
              children: 能开 ? '打开' : ''
            })]
          })]
        }, f.路径 + i);
      })
    })]
  });
});// 一条消息（2026-12-01 最后从 App.jsx 搬出来的）：按 part 类型分派画法。
const 折叠条 = /*#__PURE__*/reactExports.memo(function 折叠条({
  条,
  删,
  改,
  开预览,
  开审查,
  重发
}) {
  const [开, 设开] = reactExports.useState(false);
  if (开) {
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "iconbtn foldbar",
        onClick: () => 设开(false),
        children: "收起这一段"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(一条, {
        条: 条,
        删: 删,
        改: 改,
        开预览: 开预览,
        开审查: 开审查,
        重发: 重发
      })]
    });
  }
  const 文 = (条.parts ?? []).filter(p => p.type === 'text').map(p => p.text).join(' ');
  const 工具数 = (条.parts ?? []).filter(p => p.type === 'tool').length;
  const 摘要 = 文.replace(/\s+/g, ' ').trim().slice(0, 70);
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "row foldrow",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      className: "iconbtn foldbar",
      onClick: () => 设开(true),
      children: [条.role === 'me' ? '我' : '长命', "：", 摘要 === '' ? '（这一段没有正文）' : 摘要 + (文.length > 70 ? '…' : ''), 工具数 > 0 ? `　· ${工具数} 次工具` : '', /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "foldmore",
        children: "点开"
      })]
    })
  });
});

/** 正文块（2026-12-24）：含 ```html / ```svg 围栏的按效果图卡片画，其余还是 markdown。 */
function 文本块({
  文本
}) {
  const 段们 = 切效果图(文本);
  if (段们.length === 1 && 段们[0].类 === '文') {
    return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "md",
      dangerouslySetInnerHTML: 渲染(段们[0].文)
    });
  }
  return /*#__PURE__*/jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, {
    children: 段们.map((段, i) => 段.类 === '图' ? /*#__PURE__*/jsxRuntimeExports.jsx(效果图块, {
      种: 段.种,
      码: 段.码
    }, '图' + i) : String(段.文 ?? '').trim() === '' ? null : /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "md",
      dangerouslySetInnerHTML: 渲染(段.文)
    }, '文' + i))
  });
}

/**
 * 画一个块（2026-12-24）：过程折叠之后，正文块和过程块要分开画，
 * 画法却还是同一套——所以把「怎么画一个块」抽出来，两边共用。
 */
function 画块(p, i, 传) {
  const {
    开预览,
    开审查,
    重发,
    全开
  } = 传;
  // 键要稳（2026-12-25）：拿数组下标当键，前面多插一个块（心跳标记塞在开头…），
  // 后面那个块的键就变了 → React 把它拆了重建 → 卡片跳一下，连已点的状态都丢。
  // 审批卡、工具卡自带 id，就用 id 当键；没 id 的块才退回下标。
  const 键 = p.type === 'approval' ? '审' + String(p.id ?? i) : p.type === 'tool' ? '工' + String(p.id ?? i) : i;
  // 思考卡片一律默认收起（2026-12-02 照 DSH 改）：流式时不自动展开，
  // 不然它会一边写一边把卡片撑开，看着一直在跳。想看自己点。
  // 目标卡（2026-12-24）：这一轮的头，不折、不进过程折叠里
  if (p.type === 'goal') return /*#__PURE__*/jsxRuntimeExports.jsx(目标块, {
    件: p
  }, 键);
  if (p.type === 'think') return /*#__PURE__*/jsxRuntimeExports.jsx(思考块, {
    文本: p.text,
    全量: 全开
  }, 键);
  // 派活给子智能体的工具卡走专属卡（2026-12-24）：
  // 派活的参数是一整件活、回报又长，用普通工具卡看不出派了什么。
  if (p.type === 'tool' && (p.名 === 'spawn_task' || p.名 === 'delegate_to_agent')) {
    return /*#__PURE__*/jsxRuntimeExports.jsx(委派块, {
      件: p,
      开预览: 开预览,
      全量: 全开
    }, 键);
  }
  if (p.type === 'tool') return /*#__PURE__*/jsxRuntimeExports.jsx(工具块, {
    件: p,
    开预览: 开预览,
    开审查: 开审查,
    全量: 全开
  }, 键);
  if (p.type === 'note') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: 'note ' + (p.级 ?? 'cut'),
    children: p.text
  }, 键);
  if (p.type === 'error') return /*#__PURE__*/jsxRuntimeExports.jsx(错误卡, {
    件: p,
    重发: 重发
  }, 键);
  if (p.type === 'summary') return /*#__PURE__*/jsxRuntimeExports.jsx(摘要块卡, {
    件: p
  }, 键);
  if (p.type === 'heartbeat') return /*#__PURE__*/jsxRuntimeExports.jsx(心跳块, {
    件: p
  }, 键);
  if (p.type === 'image') return /*#__PURE__*/jsxRuntimeExports.jsx("img", {
    className: "msgimg",
    src: 接口('/file?path=' + encodeURIComponent(p.path)),
    alt: "图"
  }, 键);
  return /*#__PURE__*/jsxRuntimeExports.jsx(文本块, {
    文本: p.text
  }, 键);
}

/** 这一轮跑了多久（秒）。
 * 只认算好的整轮时长（2026-12-24）：历史那条路后端已经算好（历史投影.js），
 * 正在跑的这一轮由 发送.js 收尾时自己算。
 * 以前这里拿「消息时间 − 用户开口时间」兜底，还 Math.max(1,…) 兜成 1 秒：
 * 那个差值是模型第一声响应的延迟，不是这一轮的时长——「共执行 1 秒」就是这么来的。
 * 算不出来就不显示时长（标题退回「执行过程」），不编数字。
 */
function 共执行秒(条) {
  const 秒 = Math.round(Number(条.秒 ?? 0));
  return Number.isFinite(秒) && 秒 > 0 ? 秒 : 0;
}

/** 人话版时长：46 秒 / 1 分 26 秒。 */
function 时长文(秒) {
  if (秒 < 60) return 秒 + ' 秒';
  return Math.floor(秒 / 60) + ' 分 ' + 秒 % 60 + ' 秒';
}
const 不订阅 = () => () => {};
const 空串 = () => '';

/** 运行中那行的「最新动静」（2026-12-24）：流式思考 > 正在跑的工具 > 正在写正文 > 最后一块过程。 */
function 最新动静(过程们, 思, 文) {
  const 思文 = String(思 ?? '').trim();
  if (思文 !== '') {
    const 句 = 思文.split('\n').map(x => x.trim()).filter(x => x !== '')[0] ?? '';
    return 句 === '' ? '在思考…' : '思考：' + (句.length > 28 ? 句.slice(0, 28) + '…' : 句);
  }
  const 们 = Array.isArray(过程们) ? 过程们 : [];
  const 跑 = [...们].reverse().find(p => p?.type === 'tool' && p.态 === '跑着');
  if (跑) {
    const 摘 = 参数摘要(String(跑.参 ?? ''));
    const 进展 = 跑.进展 && Number(跑.进展.秒) > 0 ? ' · 已跑 ' + String(跑.进展.秒) + 's' : '';
    return '正在跑 ' + String(跑.名 ?? '') + (摘 === '' ? '' : ' ' + 摘) + 进展;
  }
  if (String(文 ?? '').trim() !== '') return '正在写…';
  const 尾 = 们[们.length - 1];
  if (尾 === undefined) return '在想…';
  if (尾.type === 'think') {
    const 句 = String(尾.text ?? '').split('\n').map(x => x.trim()).filter(x => x !== '')[0] ?? '';
    return 句 === '' ? '在思考…' : '思考：' + (句.length > 28 ? 句.slice(0, 28) + '…' : 句);
  }
  if (尾.type === 'tool') {
    const 摘 = 参数摘要(String(尾.参 ?? ''));
    return (尾.态 === '跑着' ? '正在跑 ' : '刚完成 ') + String(尾.名 ?? '') + (摘 === '' ? '' : ' ' + 摘);
  }
  return '';
}

/** 过程折叠那一行的头（2026-12-24）：跑着的时候秒数自己走、动作跟着最新事件变；跑完显示总时长。 */
function 过程头({
  走流,
  秒,
  起时,
  计数,
  过程们
}) {
  const 思 = reactExports.useSyncExternalStore(走流 ? 流.订阅 : 不订阅, 走流 ? 流.思考快照 : 空串);
  const 文 = reactExports.useSyncExternalStore(走流 ? 流.订阅 : 不订阅, 走流 ? 流.快照 : 空串);
  const [此刻, 设此刻] = reactExports.useState(() => Date.now());
  reactExports.useEffect(() => {
    if (!走流) return undefined;
    设此刻(Date.now());
    const 钟 = setInterval(() => 设此刻(Date.now()), 500);
    return () => clearInterval(钟);
  }, [走流]);
  const 起 = Number(起时 ?? 0);
  const 跑秒 = 走流 && 起 > 0 ? Math.max(0, Math.floor((此刻 - 起) / 1000)) : 0;
  const 题 = 走流 ? 跑秒 > 0 ? '正在执行 ' + 时长文(跑秒) : '正在执行…' : 秒 > 0 ? '共执行 ' + 时长文(秒) : '执行过程';
  const 动 = 走流 ? 最新动静(过程们, 思, 文) : '';
  const 副 = 走流 ? [动, 计数].filter(x => x !== '').join(' · ') : 计数;
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: 'rf-dot' + (走流 ? ' run' : '')
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "rf-title",
      children: 题
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "rf-sub",
      children: 副
    })]
  });
}
const 一条 = /*#__PURE__*/reactExports.memo(function 一条({
  条,
  删,
  改,
  开预览,
  开审查,
  重发
}) {
  const 是它 = 条.role === 'you';
  const 走流 = 条.流式 === true && 是它;
  // 本条消息的「全展开 / 全收起」总开关（2026-12-24）：
  // 主流都给一条全量通道（Claude Code 的 Ctrl+O 看整段会话、Codex 的 Ctrl+T 看某条命令），
  // 不用一张张点。这里只管这一条消息里的思考卡/工具卡/委派卡。
  const [全开, 设全开] = reactExports.useState(false);
  const [折开, 设折开] = reactExports.useState(false);
  const 有卡 = (条.parts ?? []).some(p => p.type === 'think' || p.type === 'tool');
  // 过程块（思考 + 普通工具）跟正文块分开（2026-12-24）：
  // 一轮跑下来几十个单行卡铺满屏，看着就是一长串噪音。
  // 主流是跑完收成一行（DSH：共执行 46 秒 ›），点开才看过程。
  // 派活卡不折：派给谁、干了什么是要紧的事，得一眼看见。
  const 传 = {
    开预览,
    开审查,
    重发,
    全开
  };
  const 全部们 = 条.parts ?? [];
  const 是委派 = p => p.type === 'tool' && (p.名 === 'spawn_task' || p.名 === 'delegate_to_agent');
  // 目标卡（2026-12-24）：单独拎出来画在最前面。它是这一轮的头，
  // 既不折进过程里，也不跟正文混排——用户盯着的是「走到第几步、哪步成了」。
  const 目标们 = 全部们.filter(p => p.type === 'goal');
  // 审批卡（2026-12-25 18:30）不在流里了：改成盖在输入框上面的弹层，
  // 点完就下去。这儿只负责把它从这条消息里摘出去（别在流里再画一张）。
  const 过程们 = 全部们.filter(p => (p.type === 'think' || p.type === 'tool') && !是委派(p));
  // 过程按工具归组（2026-12-24）：连续的同名工具合成一组，
  // 组头一句人话概括（「读了 3 个文件」）。展开后是几条能扫的轨，不是一堵墙。
  const 组们 = 算分组(过程们);
  // 交付物（2026-12-24）：present 标出的产物从过程流里拎出来，正文下面单独出大卡。
  const 交付们 = 抠交付们(全部们);
  const 其余们 = 全部们.filter(p => p.type !== 'goal' && p.type !== 'approval' && p.type !== 'ask' && (!(p.type === 'think' || p.type === 'tool') || 是委派(p)));
  const 秒 = 共执行秒(条);
  // 2026-12-24：跑着也收成一行（点开才展开）；跑完照样收着。
  const 折过程 = 过程们.length > 0;
  const 过程摘要 = (() => {
    const 思 = 过程们.filter(p => p.type === 'think').length;
    const 工 = 过程们.length - 思;
    const 派 = 全部们.filter(p => 是委派(p)).length;
    const 些 = [];
    if (思 > 0) 些.push('思考 ' + 思);
    if (工 > 0) 些.push('工具 ' + 工);
    if (派 > 0) 些.push('派活 ' + 派);
    return 些.join(' · ');
  })();
  // 系统消息（心跳、定时）：不挂谁的名，画一条浅灰提示（2026-12-01）
  if (条.role === 'sys') {
    return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sysmsg",
      children: (条.parts ?? []).map((p, i) => /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "md",
        dangerouslySetInnerHTML: 渲染(String(p.text ?? ''))
      }, i))
    });
  }
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: 'row ' + (是它 ? '' : 'me'),
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "who",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "who-name",
        children: 是它 ? '长命' : '用户'
      }), 条.时间 ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "msgtime",
        children: new Date(条.时间).toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        })
      }) : null, 条.改写 && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "editedmark",
        title: "这条被用户改过",
        children: "改过"
      }), 是它 && /*#__PURE__*/jsxRuntimeExports.jsx(槽位, {
        名: "消息头",
        外class: "msg-slot",
        传: {
          条
        }
      }), 有卡 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "fl-all",
        onClick: () => 设全开(!全开),
        title: "这一条消息里的卡片，全展开或全收起",
        children: 全开 ? '全收起' : '全展开'
      }), 条.seq !== undefined && 条.seq !== null && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "ops",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
          title: "改这条并重发",
          onClick: () => 改?.(条),
          children: /*#__PURE__*/jsxRuntimeExports.jsx(Pencil, {
            size: 14
          })
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          title: "删这条",
          onClick: () => 删?.(条),
          children: /*#__PURE__*/jsxRuntimeExports.jsx(Trash2, {
            size: 14
          })
        })]
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: 'bubble ' + (是它 ? 'you' : 'me') + (条.parts.length === 0 && 条.流式 ? ' bare' : ''),
      children: [条.注入 && /*#__PURE__*/jsxRuntimeExports.jsx(注入块, {
        清单: 条.注入
      }), 目标们.map((p, i) => 画块(p, '目' + i, 传)), 折过程 && /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
        className: 'runfold' + (走流 ? ' running' : ''),
        open: 折开,
        onToggle: e => 设折开(e.currentTarget.open),
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("summary", {
          children: [折开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
            size: 13,
            className: "foldcaret"
          }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
            size: 13,
            className: "foldcaret"
          }), /*#__PURE__*/jsxRuntimeExports.jsx(过程头, {
            走流: 走流,
            秒: 秒,
            起时: 条.时间,
            计数: 过程摘要,
            过程们: 过程们
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "rf-more",
            children: 折开 ? '收起' : '展开'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "runfoldbody",
          children: 组们.map((组, i) => 组.类型 === '工具' ? /*#__PURE__*/jsxRuntimeExports.jsx(工具组块, {
            组: 组,
            开预览: 开预览,
            开审查: 开审查,
            全量: 全开
          }, '组' + i) : 画块(组.块们[0], '过' + i, 传))
        })]
      }), !折过程 && 过程们.map((p, i) => 画块(p, i, 传)), 其余们.map((p, i) => 画块(p, '其' + i, 传)), 走流 && /*#__PURE__*/jsxRuntimeExports.jsx(流尾巴, {
        显示: true,
        并进过程: 折过程
      }), 交付们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx(交付物区, {
        件们: 交付们,
        开预览: 开预览
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx(槽位, {
      名: "消息尾部",
      外class: "msg-slot",
      传: {
        条
      }
    })]
  });
});// 审批卡（2026-12-25 18:30 改成弹层）：盖在输入框上面，不长在对话流里。
//
// 为什么改：长在流里的那张卡，两轮摸索下来越改越怪——贴在消息里会跟正文叠在一起，
// 钉在顶上又会盖住字。主流做法就一条：审批来了，弹一条在输入框上面，
// 你点「允许一次」或者「拒绝」，它立刻下去。这儿就照这个来。
//
// 状态由外面管（部件-对话.jsx 有一份「已答」表）：点完就收起来；
// 要是没发出去（过期 / 网络不对），让它回来，并说清楚为什么。
function 审批卡({
  件,
  设答,
  通知
}) {
  const 路径们 = Array.isArray(件.路径们) ? 件.路径们 : Array.isArray(件.路径) ? 件.路径 : [];
  const 回 = async 允许 => {
    // 先收起来：点完就该下去，等网络往返才收，手感不对
    设答?.(件.id, 允许 ? '允许' : '拒绝');
    try {
      const r = await fetch(接口('/approve'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          id: 件.id,
          允许
        })
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok === false) {
        // 过期了 / 答过了：让它回来，别让人以为批过了
        设答?.(件.id, '');
        通知?.(String(d.说明 ?? d.错误 ?? '这张审批没成'));
      }
    } catch (e) {
      设答?.(件.id, '');
      通知?.('审批没发出去：' + (e?.message ?? e));
      静默(e, '部件-审批');
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "appcard",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "apphead",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
        className: "appdot"
      }), "等待审批"]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "appbody",
      children: ["工具 ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
        children: 件.工具
      }), " 想动地盘外的东西", 件.原因 ? '：' + 件.原因 : '。']
    }), 路径们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
      className: "appcode",
      children: 路径们.join('\n')
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "appactions",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "appno",
        onClick: () => 回(false),
        children: "拒绝"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "appyes",
        onClick: () => 回(true),
        children: "允许一次"
      })]
    })]
  });
}

// 提问卡（2026-12-25）：跟审批卡同一个弹层位置——问的是「是什么」，不是「许不许」。
// 以前它走 App 的整屏弹框（设框），跟审批卡像两个世界；现在都从输入框上面出来，
// 点一个选项（或自己写一句）就下去，POST /answer。
function 提问卡({
  件,
  设答,
  通知
}) {
  const 选项们 = Array.isArray(件.选项们) ? 件.选项们 : [];
  const [自己写, 设自己写] = reactExports.useState('');
  const 回 = async 答案 => {
    设答?.(件.id, '答了'); // 先收起来：点了就下去，不答等网络来回
    try {
      const r = await fetch(接口('/answer'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          id: 件.id,
          答案: String(答案 ?? '')
        })
      });
      const d = await r.json().catch(() => ({}));
      if (d.ok === false) {
        // 过期了 / 答过了：让它回来，别让人以为答上了
        设答?.(件.id, '');
        通知?.(String(d.说明 ?? d.错误 ?? '这个回答没送到'));
      }
    } catch (e) {
      设答?.(件.id, '');
      通知?.('回答没发出去：' + (e?.message ?? e));
      静默(e, '部件-审批');
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "appcard",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "apphead",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
        className: "appdot"
      }), "它要问你一句"]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "appbody",
      children: 件.问题
    }), 选项们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "appchoices",
      children: 选项们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "appchoice",
        onClick: () => 回(x),
        children: x
      }, i))
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "appactions",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
        className: "appinput",
        value: 自己写,
        placeholder: 选项们.length > 0 ? '或者自己写' : '写点什么',
        onChange: e => 设自己写(e.target.value),
        onKeyDown: e => {
          if (e.key === 'Enter') 回(自己写);
        }
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "appyes",
        onClick: () => 回(自己写),
        children: "回答"
      })]
    })]
  });
}// 检查点（2026-12-27）：页面、对话条、确认框共用的小工具。
// 检查点是宿主级文件安全网：自动前像、手动打点、确认后往回退；不是 Git，也不替用户做决定。
const 订户们 = new Set();

/** 宿主通过当前 SSE 推来的检查点事件（建档/更新/退回/工具要确认）。 */
function 发检查点事件(事件) {
  for (const 订 of [...订户们]) {
    try {
      订(事件);
    } catch {/* 一个组件挂不能影响别的 */}
  }
}

/** 订阅检查点事件；返回退订函数。 */
function 订检查点(回) {
  订户们.add(回);
  return () => {
    订户们.delete(回);
  };
}

/** 调检查点接口：非 2xx 或 ok:false 都抛成带人话的 Error。
 *  选项.允许失败=true：只认 HTTP 状态，顶层 ok:false 不抛——退回是逐项的，
 *  部分失败也要把 result 明细带回来逐条列，不能只给一句「接口失败」丢掉明细。 */
async function 调检查点(路径, 体, 选项 = {}) {
  let r;
  try {
    r = await fetch(接口(路径), 体 === undefined ? undefined : {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify(体)
    });
  } catch (e) {
    throw new Error('连不上宿主的检查点接口：' + String(e?.message ?? e));
  }
  let d;
  try {
    d = await r.json();
  } catch {
    throw new Error('宿主的检查点接口回了一份看不懂的东西');
  }
  if (!r?.ok || d?.ok === false && 选项?.允许失败 !== true) throw new Error(String(d?.error ?? d?.错误 ?? '检查点接口失败（' + (r?.status ?? '?') + '）'));
  return d;
}
const 类名表 = {
  auto: '自动',
  manual: '手动',
  safety: '退前保护',
  cmd: '命令'
};
const 动作表 = {
  restore: '恢复',
  delete: '删除',
  noop: '不变'
};
function 时字(t) {
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return '';
  const 两 = n => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${两(d.getDate())} ${两(d.getHours())}:${两(d.getMinutes())}`;
}
function 近字(t) {
  const n = new Date(t).getTime();
  if (!Number.isFinite(n)) return '';
  const 秒 = Math.max(0, Math.floor((Date.now() - n) / 1000));
  if (秒 < 60) return '刚刚';
  if (秒 < 3600) return Math.floor(秒 / 60) + ' 分钟前';
  if (秒 < 86400) return Math.floor(秒 / 3600) + ' 小时前';
  return 时字(t);
}
function 字节字(n) {
  const v = Number(n) || 0;
  if (v < 1024) return v + ' B';
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + ' KB';
  if (v < 1024 * 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + ' MB';
  return (v / 1024 / 1024 / 1024).toFixed(2) + ' GB';
}
function 文件名(p) {
  const s = String(p ?? '');
  return s.split(/[\\/]/).filter(Boolean).pop() || s;
}
function 跳因(r) {
  const s = String(r ?? '');
  if (s === 'external_changed') return '预览后又被外部改动';
  if (s === '敏感文件') return '敏感文件不保存';
  if (s.includes('太大')) return s;
  if (s.includes('太多')) return s;
  if (s.includes('排除')) return '按规则排除';
  return s || '跳过';
}var reactDomExports = requireReactDom();// 检查点确认框（2026-12-27）：退回文件前，把要动哪些文件摊开让人点头。
// 两种来源共用：主脑调 restore 工具时的 checkpoint询问；页面点「退回」后的预览令牌。
function 数动作(actions) {
  const c = {
    restore: 0,
    delete: 0,
    noop: 0
  };
  for (const a of actions) if (c[a.action] !== undefined) c[a.action] += 1;
  return c;
}
function 检查点确认框({
  初件,
  关,
  通知
}) {
  const [件, 设件] = reactExports.useState(初件);
  const [忙, 设忙] = reactExports.useState(false);
  const [错, 设错] = reactExports.useState('');
  const [结果, 设结果] = reactExports.useState(null);
  reactExports.useEffect(() => {
    设件(初件);
    设结果(null);
    设错('');
  }, [初件]);
  reactExports.useEffect(() => {
    const 按 = e => {
      if (e.key === 'Escape' && !忙) {
        try {
          关?.();
        } catch (e2) {
          静默(e2, '检查点框');
        }
      }
    };
    window.addEventListener('keydown', 按);
    return () => window.removeEventListener('keydown', 按);
  }, [忙, 关]);
  const 是工具 = 件?.来源 === 'tool';
  const 令牌 = String(件?.令牌 ?? 件?.token ?? '');
  const 过期 = 件?.过期 === true || 令牌 === '';
  const 动作们 = reactExports.useMemo(() => Array.isArray(件?.actions) ? 件.actions : [], [件]);
  const 计数 = 件?.counts && typeof 件.counts === 'object' ? 件.counts : 数动作(动作们);
  const 跳过们 = Array.isArray(件?.skipped) ? 件.skipped : [];
  const 被外改 = 件?.externalChanged === true || 件?.强制外部覆盖 === true;
  const 还能强制 = 跳过们.some(x => x?.reason === 'external_changed');
  const 已强制 = 件?.强制外部覆盖 === true;
  const 有改 = Number(计数?.restore || 0) + Number(计数?.delete || 0) > 0;
  const 点类 = 件?.点类 ?? 件?.kind;
  const 名 = 件?.point?.title || (点类 ? (类名表[点类] || 点类) + '检查点' : '检查点');
  const 同意 = async () => {
    if (忙 || 过期 || 结果) return;
    设忙(true);
    设错('');
    try {
      if (是工具) {
        await 调检查点('/checkpoints/decide', {
          token: 令牌,
          agree: true
        });
        发检查点事件({
          类型: '刷新'
        });
        通知?.('已同意退回，长命正在处理');
        关?.();
      } else {
        // 2026-12-31：退回可能只成一部分——让顶层 ok:false 也把 result 带回来，
        // 下面按 结果.ok 决定红绿并逐条列失败项，而不是抛成一句「接口失败」丢掉明细。
        const d = await 调检查点('/checkpoints/restore', {
          token: 令牌,
          forceExternal: 已强制
        }, {
          允许失败: true
        });
        设结果(d.result ?? {
          ok: d.ok !== false,
          message: String(d.error ?? '检查点已退回')
        });
        发检查点事件({
          类型: '刷新'
        });
        通知?.(d.result?.message ?? d.error ?? '检查点已退回');
      }
    } catch (e) {
      设错(String(e?.message ?? e));
    } finally {
      设忙(false);
    }
  };
  const 拒绝 = async () => {
    if (忙) return;
    设错('');
    if (是工具 && !过期 && !结果) {
      设忙(true);
      try {
        await 调检查点('/checkpoints/decide', {
          token: 令牌,
          agree: false
        });
      } catch (e) {
        静默(e, '检查点框');
      } finally {
        设忙(false);
      }
    }
    关?.();
  };
  const 强制重看 = async () => {
    if (忙 || 是工具) return;
    设忙(true);
    设错('');
    try {
      const 预 = await 调检查点('/checkpoints/preview', {
        id: 件?.pointId ?? 件?.point?.id,
        forceExternal: true
      });
      if (预?.token) 设件({
        来源: 'ui',
        ...预,
        强制外部覆盖: true
      });else 设错(预?.message ?? '没有需要退回的改动');
    } catch (e) {
      设错(String(e?.message ?? e));
    } finally {
      设忙(false);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "cp-mask",
    role: "presentation",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "cp-dialog",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "检查点退回确认",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-dialog-head",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-dialog-k",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(RotateCcw, {
            size: 15
          }), 是工具 ? '长命想退回检查点' : '确认退回检查点']
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-x",
          onClick: 拒绝,
          disabled: 忙,
          "aria-label": "关闭",
          children: /*#__PURE__*/jsxRuntimeExports.jsx(X, {
            size: 16
          })
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-dialog-title",
        children: 名
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-sem",
        children: 件?.semantics || (点类 === 'auto' ? '撤销这一轮及之后由文件工具产生的改动' : 点类 === 'safety' ? '回到退回前保护时的内容' : '把下面这些文件恢复为打点时的内容；当时不存在、后来新建的也会删掉')
      }), 件?.过期 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-expired",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(TriangleAlert, {
          size: 16
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: "这次确认已经过期，或者主脑那边不等了。文件一点没动；需要退回请重新预览。"
        })]
      }) : 结果 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: 'cp-result ' + (结果.ok ? 'ok' : 'err'),
        children: [结果.ok ? /*#__PURE__*/jsxRuntimeExports.jsx(CircleCheck, {
          size: 19
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(TriangleAlert, {
          size: 19
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
            children: 结果.message || (结果.ok ? '文件已退回' : '退回没有全部完成')
          }), 结果.ok && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-meta",
            children: ["恢复 ", 结果.restored ?? 0, " 个 · 删除 ", 结果.deleted ?? 0, " 个 · 未变 ", 结果.unchanged ?? 结果.noop ?? 0, " 个"]
          }), 结果.safetyId && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-meta",
            children: ["退前自保点 ", /*#__PURE__*/jsxRuntimeExports.jsx("code", {
              children: 结果.safetyId
            }), " — 反悔时可以退回它。"]
          }), Array.isArray(结果.failures) && 结果.failures.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("ul", {
            className: "cp-ul cp-fail",
            children: 结果.failures.map((f, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("li", {
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("code", {
                children: 文件名(f.path)
              }), "：", f.error]
            }, i))
          }), Array.isArray(结果.warnings) && 结果.warnings.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("ul", {
            className: "cp-ul cp-warn",
            children: 结果.warnings.map((w, i) => /*#__PURE__*/jsxRuntimeExports.jsx("li", {
              children: w
            }, i))
          })]
        })]
      }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-counts",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "cp-pill restore",
            children: ["恢复 ", 计数.restore ?? 0]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "cp-pill delete",
            children: ["删除 ", 计数.delete ?? 0]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "cp-pill noop",
            children: ["不变 ", 计数.noop ?? 0]
          }), 件?.强制外部覆盖 === true && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "cp-pill danger",
            children: "强制覆盖外部改动"
          })]
        }), 被外改 && !已强制 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-warnbox",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(TriangleAlert, {
            size: 16
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "有文件在检查点之后又被外部改过。默认不覆盖，先看下面的跳过项。"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "cp-files",
          children: 动作们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "cp-muted",
            children: "没有可列出的文件动作。"
          }) : 动作们.map((a, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-file",
            title: String(a.path ?? ''),
            children: [/*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
              size: 14
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "cp-file-name",
              children: 文件名(a.path)
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "cp-file-dir",
              children: String(a.path ?? '')
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 'cp-act ' + String(a.action),
              children: 动作表[a.action] ?? a.action
            }), a.externalChanged === true && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "cp-flag",
              children: "外部有改动"
            })]
          }, String(a.path ?? i)))
        }), 跳过们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-skipped",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-muted",
            children: ["没放进这次退回的 ", 跳过们.length, " 项："]
          }), 跳过们.slice(0, 8).map((s, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-skip-row",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("code", {
              children: 文件名(s.path)
            }), "：", 跳因(s.reason)]
          }, i)), 跳过们.length > 8 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-muted",
            children: ["……另有 ", 跳过们.length - 8, " 项，详见宿主审计。"]
          })]
        }), !是工具 && 还能强制 && !已强制 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-forcebtn",
          onClick: 强制重看,
          disabled: 忙,
          children: "仍要覆盖外部改动并重新预览"
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-note",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
            size: 14
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "退回前会先留一个退前保护点。这里只恢复或删除文件内容，不撤销命令的外部副作用，也不替代 Git 或备份。"
          })]
        })]
      }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-error",
        role: "alert",
        children: 错
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-actions",
        children: 结果 ? /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-btn primary",
          onClick: () => {
            关?.();
          },
          children: "关闭"
        }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
            type: "button",
            className: "cp-btn",
            onClick: 拒绝,
            disabled: 忙,
            children: 是工具 ? '不同意' : '取消'
          }), !过期 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            type: "button",
            className: "cp-btn primary",
            onClick: 同意,
            disabled: 忙 || !有改,
            children: 忙 ? '正在处理…' : 是工具 ? '同意退回' : 被外改 && 已强制 ? '强制退回' : '确认退回'
          })]
        })
      })]
    })
  });
}

/** 手动打点框：名称可留空；路径至少写一个，免得不知不觉扫了整个工作篮。 */
function 打点框({
  会话号 = '',
  锚seq = null,
  关,
  成了
}) {
  const [名, 设名] = reactExports.useState('');
  const [路们, 设路们] = reactExports.useState('');
  const [忙, 设忙] = reactExports.useState(false);
  const [错, 设错] = reactExports.useState('');
  reactExports.useEffect(() => {
    const 按 = e => {
      if (e.key === 'Escape' && !忙) 关?.();
    };
    window.addEventListener('keydown', 按);
    return () => window.removeEventListener('keydown', 按);
  }, [忙, 关]);
  const 交 = async e => {
    e?.preventDefault?.();
    if (忙) return;
    设忙(true);
    设错('');
    try {
      const paths = String(路们 ?? '').split(/[\r\n,，;；]+/).map(x => x.trim()).filter(Boolean);
      if (paths.length === 0) throw new Error('至少要写一个要保护的文件或目录路径');
      const d = await 调检查点('/checkpoints/create', {
        name: 名.trim(),
        paths,
        session: 会话号,
        ...(锚seq === null || 锚seq === undefined ? {} : {
          anchorSeq: 锚seq
        })
      });
      发检查点事件({
        类型: '刷新'
      });
      成了?.(d);
      关?.();
    } catch (err) {
      设错(String(err?.message ?? err));
    } finally {
      设忙(false);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "cp-mask",
    role: "presentation",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("form", {
      className: "cp-dialog cp-create",
      onSubmit: 交,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "手动打检查点",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-dialog-head",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-dialog-k",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
            size: 15
          }), "手动打一个检查点"]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-x",
          onClick: () => {
            if (!忙) 关?.();
          },
          "aria-label": "关闭",
          children: /*#__PURE__*/jsxRuntimeExports.jsx(X, {
            size: 16
          })
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("label", {
        className: "cp-label",
        htmlFor: "cp-create-name",
        children: "名字（可不填）"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
        id: "cp-create-name",
        className: "cp-input",
        autoFocus: true,
        value: 名,
        onChange: e => 设名(e.target.value),
        placeholder: "比如：改文档之前",
        maxLength: 120
      }), /*#__PURE__*/jsxRuntimeExports.jsx("label", {
        className: "cp-label",
        htmlFor: "cp-create-paths",
        children: "要保护哪些路径（至少一个）"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
        id: "cp-create-paths",
        className: "cp-textarea",
        value: 路们,
        onChange: e => 设路们(e.target.value),
        placeholder: '每行一个文件或目录，比如：\nE:\\长命\\工作篮\\某目录',
        rows: 4
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-note",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
          size: 14
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: "只存普通文件的内容前像；敏感文件、排除目录、过大或过多的内容会跳过并列出来。不管 Git、不动别处。"
        })]
      }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-error",
        role: "alert",
        children: 错
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-actions",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-btn",
          onClick: () => {
            if (!忙) 关?.();
          },
          disabled: 忙,
          children: "取消"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "submit",
          className: "cp-btn primary",
          disabled: 忙,
          children: 忙 ? '正在存…' : '打点'
        })]
      })]
    })
  });
}// 检查点明细内容（2026-12-27）：管理页和对话浮层共用，只负责把条目/跳过项摊开。
function 检查点明细内容({
  点 = {}
}) {
  const 项们 = Array.isArray(点.entries) ? 点.entries : [];
  const 跳们 = Array.isArray(点.skipped) ? 点.skipped : [];
  const 旧 = x => x?.present ? 字节字(x.size) : '不存在';
  const 前后 = e => e.after ? `${旧(e.before)} → ${旧(e.after)}` : `当时：${旧(e.before)}`;
  if (项们.length === 0 && 跳们.length === 0) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "cp-muted",
    children: "这个点里没有文件明细。"
  });
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [项们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "cp-entrylist",
      children: 项们.map((e, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-entry",
        title: String(e.path ?? ''),
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-entry-top",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
            size: 13
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "cp-entry-name",
            children: 文件名(e.path)
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "cp-entry-size",
            children: 前后(e)
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "cp-entry-path",
          children: String(e.path ?? '')
        })]
      }, i))
    }), 跳们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "cp-skipped",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-muted",
        children: ["当时跳过的 ", 跳们.length, " 项（只列前 12 条）："]
      }), 跳们.slice(0, 12).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-skip-row",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("code", {
          children: 文件名(x.path)
        }), "：", 跳因(x.reason)]
      }, i))]
    })]
  });
}// 检查点浮层（2026-12-27）：一个入口同时收成顶部胶囊和消息旁小签。
// 点开就在触发按钮旁看最近几个点；详情按需读、退回仍走确认框，全部记录留在管理页。
const 最多显示 = 5;
function 用浮层位置(开, 钮引, 层引, 靠右) {
  const [位, 设位] = reactExports.useState(null);
  const 排 = reactExports.useCallback(() => {
    const 钮 = 钮引.current;
    const 层 = 层引.current;
    if (!钮 || !层) return;
    const a = 钮.getBoundingClientRect();
    const b = 层.getBoundingClientRect();
    const 宽 = b.width || Math.min(400, window.innerWidth - 16);
    const 高 = b.height || 0;
    let 左 = 靠右 ? a.right - 宽 : a.left;
    左 = Math.max(8, Math.min(左, Math.max(8, window.innerWidth - 宽 - 8)));
    const 下 = a.bottom + 8;
    const 上 = a.top - 8 - 高;
    const 顶 = 下 + 高 <= window.innerHeight - 8 ? 下 : 上 >= 8 ? 上 : Math.max(8, window.innerHeight - 8 - 高);
    设位(旧 => 旧 && Math.abs(旧.左 - 左) < 0.5 && Math.abs(旧.顶 - 顶) < 0.5 ? 旧 : {
      左,
      顶
    });
  }, [靠右, 钮引, 层引]);
  reactExports.useLayoutEffect(() => {
    if (!开) {
      设位(null);
      return undefined;
    }
    排();
    window.addEventListener('resize', 排);
    document.addEventListener('scroll', 排, true);
    let 观 = null;
    if (typeof ResizeObserver === 'function' && 层引.current) {
      观 = new ResizeObserver(排);
      观.observe(层引.current);
    }
    return () => {
      window.removeEventListener('resize', 排);
      document.removeEventListener('scroll', 排, true);
      观?.disconnect();
    };
  }, [开, 排, 层引]);
  return 位;
}
function 检查点入口({
  变体 = '顶部',
  表,
  点们: 给点们 = null,
  锚seq = null,
  会话号 = '',
  去检查点 = null,
  通知 = null
}) {
  const [开, 设开] = reactExports.useState(false);
  const [忙, 设忙] = reactExports.useState('');
  const [展开们, 设展开们] = reactExports.useState({});
  const [确认, 设确认] = reactExports.useState(null);
  const [打点, 设打点] = reactExports.useState(false);
  const [错, 设错] = reactExports.useState('');
  const 钮引 = reactExports.useRef(null);
  const 层引 = reactExports.useRef(null);
  const 开引 = reactExports.useRef(开);
  开引.current = 开;
  const 靠右 = 变体 === '消息';
  const 位 = 用浮层位置(开, 钮引, 层引, 靠右);
  const 点们 = Array.isArray(给点们) ? 给点们 : Array.isArray(表?.points) ? 表.points : [];
  const 是开 = 表?.enabled === true;
  const 总 = 变体 === '消息' ? 点们.length : Number(表?.total ?? 点们.length);
  const 最近 = 点们[0] || null;
  const 显示们 = 点们.slice(0, 最多显示);
  const 闭 = reactExports.useCallback((还焦 = false) => {
    设开(false);
    if (还焦) 钮引.current?.focus();
  }, []);
  reactExports.useEffect(() => {
    if (!开) return undefined;
    设错('');
    const 外边 = e => {
      if (钮引.current?.contains?.(e.target)) return;
      if (层引.current?.contains?.(e.target)) return;
      if (e.target?.closest?.('.cp-mask')) return;
      设开(false);
    };
    const 键 = e => {
      if (e.key !== 'Escape' || document.querySelector('.cp-mask')) return;
      闭(true);
    };
    document.addEventListener('mousedown', 外边);
    document.addEventListener('keydown', 键);
    return () => {
      document.removeEventListener('mousedown', 外边);
      document.removeEventListener('keydown', 键);
    };
  }, [开, 闭]);
  const 切明细 = async p => {
    const 旧 = 展开们[p.id];
    if (旧?.开) {
      设展开们(s => ({
        ...s,
        [p.id]: {
          ...旧,
          开: false
        }
      }));
      return;
    }
    设展开们(s => ({
      ...s,
      [p.id]: {
        开: true,
        载: !旧?.点,
        点: 旧?.点 ?? null
      }
    }));
    if (旧?.点) return;
    try {
      const d = await 调检查点('/checkpoints/item?id=' + encodeURIComponent(p.id));
      设展开们(s => ({
        ...s,
        [p.id]: {
          开: s[p.id]?.开 ?? true,
          载: false,
          点: d.point || {}
        }
      }));
    } catch (e) {
      设展开们(s => ({
        ...s,
        [p.id]: {
          开: s[p.id]?.开 ?? true,
          载: false,
          错误: String(e?.message ?? e)
        }
      }));
    }
  };
  const 预览退 = async p => {
    if (忙) return;
    设忙('预览:' + p.id);
    设错('');
    try {
      const 预 = await 调检查点('/checkpoints/preview', {
        id: p.id
      });
      if (!开引.current) return;
      if (!预.token) {
        const 话 = 预.message || '这个点现在没有需要退回的改动';
        设错(话);
        通知?.(话);
        return;
      }
      设确认(预);
    } catch (e) {
      const 话 = String(e?.message ?? e);
      if (开引.current) {
        设错(话);
        通知?.(话);
      }
    } finally {
      设忙('');
    }
  };
  const 胶囊文案 = !是开 ? `检查点 · 自动已关${总 ? ` · ${总} 个` : ''}` : 总 === 0 ? '检查点 · 还没有 · 改文件前自动留档' : `检查点 · 已开 · ${总} 个${最近 ? ` · 最新 ${近字(最近.createdAt)}` : ''}`;
  const 签文案 = 点们.length > 1 ? `${点们.length} 个点` : `${Number(点们[0]?.fileCount ?? 0)} 个文件`;
  const 签题 = 点们.length > 1 ? `检查点：${点们.length} 个${最近 ? `，最近 ${时字(最近.createdAt)}` : ''}` : `检查点：${点们[0]?.title || '文件前像'} · ${时字(点们[0]?.createdAt)} · ${签文案}`;
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [靠右 ? /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      type: "button",
      ref: 钮引,
      className: 'cpmsg' + (开 ? ' on' : ''),
      "aria-haspopup": "dialog",
      "aria-expanded": 开,
      "aria-controls": 开 ? 'checkpoint-pop' : undefined,
      title: 签题,
      onClick: () => 设开(v => !v),
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(Bookmark, {
        size: 11
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: 签文案
      })]
    }) : /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      type: "button",
      ref: 钮引,
      className: 'cpcapsule' + (是开 ? '' : ' off'),
      "aria-haspopup": "dialog",
      "aria-expanded": 开,
      "aria-controls": 开 ? 'checkpoint-pop' : undefined,
      title: "检查点是宿主保存的文件前像，不是 Git 或整机备份",
      onClick: () => 设开(v => !v),
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
        className: "cpdot",
        "aria-hidden": "true"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(Bookmark, {
        size: 13
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "cpcapsule-t",
        children: 胶囊文案
      }), /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 13,
        className: "cpcapsule-caret"
      })]
    }), 开 && /*#__PURE__*/reactDomExports.createPortal(/*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        ref: 层引,
        id: "checkpoint-pop",
        role: "dialog",
        "aria-label": "检查点",
        className: "cppop",
        style: 位 ? {
          left: 位.左,
          top: 位.顶
        } : undefined,
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cppop-head",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cppop-hmain",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "cppop-hicon",
              children: /*#__PURE__*/jsxRuntimeExports.jsx(Bookmark, {
                size: 15
              })
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: "cppop-htext",
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("strong", {
                children: 靠右 ? 点们.length > 1 ? `这一轮的 ${点们.length} 个检查点` : '这一轮的检查点' : '检查点'
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                className: 'cppop-state' + (是开 ? '' : ' off'),
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
                  "aria-hidden": "true"
                }), 是开 ? '自动已开 · 写文件前留前像' : '自动已关 · 仍可手动打点']
              })]
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            type: "button",
            className: "cp-x cppop-x",
            "aria-label": "关闭检查点浮层",
            onClick: () => 闭(true),
            children: /*#__PURE__*/jsxRuntimeExports.jsx(X, {
              size: 16
            })
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cppop-tools",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
            type: "button",
            className: "cp-btn cppop-addbtn",
            onClick: () => 设打点(true),
            children: [/*#__PURE__*/jsxRuntimeExports.jsx(Plus, {
              size: 14
            }), "留个点"]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "cppop-hint",
            children: 靠右 ? `共 ${点们.length} 个` : `最近 ${显示们.length}${总 > 显示们.length ? ` / 共 ${总}` : ''} 个`
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "cppop-body",
          children: 显示们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cppop-empty",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
              size: 22
            }), /*#__PURE__*/jsxRuntimeExports.jsx("b", {
              children: 是开 ? '还没有检查点' : '自动检查点关着'
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              children: 是开 ? '下一轮改文件前会自动留前像；也可以现在点「留个点」先存一份。' : '仍可按上面的「留个点」手动存一份前像，也可以退回已有的点。'
            })]
          }) : 显示们.map(p => {
            const 细 = 展开们[p.id] || {};
            const 名 = p.title || (类名表[p.kind] || p.kind) + '检查点';
            return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: 'cppop-item' + (细.开 ? ' open' : ''),
              children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "cppop-row",
                children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
                  type: "button",
                  className: "cppop-rowbtn",
                  "aria-expanded": !!细.开,
                  "aria-controls": 'cp-pop-detail-' + p.id,
                  title: 名,
                  onClick: () => 切明细(p),
                  children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                    className: 'cp-kind ' + p.kind,
                    children: 类名表[p.kind] || p.kind
                  }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                    className: "cppop-rowmain",
                    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                      className: "cppop-name",
                      children: [名, p.complete === false && /*#__PURE__*/jsxRuntimeExports.jsx("em", {
                        className: "cp-incomplete",
                        children: "不完整"
                      })]
                    }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                      className: "cppop-meta",
                      children: [时字(p.createdAt), " · ", Number(p.fileCount ?? 0), " 个文件 · ", 字节字(p.totalBytes), p.trigger === 'before_restore' ? ' · 退回前自动留' : '', p.session ? ` · ${p.session}` : '']
                    })]
                  }), 细.开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
                    size: 14
                  }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
                    size: 14
                  })]
                }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
                  type: "button",
                  className: "cppop-prevbtn",
                  disabled: !!忙,
                  title: "先预览会动哪些文件，确认后才退回",
                  onClick: () => 预览退(p),
                  children: [忙 === '预览:' + p.id ? /*#__PURE__*/jsxRuntimeExports.jsx(LoaderCircle, {
                    size: 13,
                    className: "cp-spin"
                  }) : /*#__PURE__*/jsxRuntimeExports.jsx(RotateCcw, {
                    size: 13
                  }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                    children: "预览退回"
                  })]
                })]
              }), 细.开 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
                className: "cppop-detail",
                id: 'cp-pop-detail-' + p.id,
                children: 细.载 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                  className: "cp-muted",
                  children: [/*#__PURE__*/jsxRuntimeExports.jsx(LoaderCircle, {
                    size: 13,
                    className: "cp-spin"
                  }), " 正在读文件明细…"]
                }) : 细.错误 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
                  className: "cp-error",
                  role: "alert",
                  children: 细.错误
                }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
                  children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                    className: "cp-detail-meta",
                    children: [/*#__PURE__*/jsxRuntimeExports.jsx("code", {
                      children: p.id
                    }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                      children: ["seq ", p.seq ?? '—']
                    }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                      children: ["锚 seq ", p.anchorSeq ?? '—']
                    }), p.session ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                      children: ["会话 ", p.session]
                    }) : null]
                  }), /*#__PURE__*/jsxRuntimeExports.jsx(检查点明细内容, {
                    点: 细.点 || {}
                  })]
                })
              })]
            }, p.id);
          })
        }), 错 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "cp-error cppop-err",
          role: "alert",
          children: 错
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cppop-foot",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "cppop-foot-hint",
            children: 总 > 最多显示 ? `只列最近 ${最多显示} 个` : '只回退文件内容'
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
            type: "button",
            className: "cppop-all",
            onClick: () => {
              设开(false);
              去检查点?.();
            },
            children: ["全部记录 ", /*#__PURE__*/jsxRuntimeExports.jsx(ArrowRight, {
              size: 13
            })]
          })]
        })]
      }), 确认 && /*#__PURE__*/jsxRuntimeExports.jsx(检查点确认框, {
        初件: 确认,
        关: () => 设确认(null),
        通知: 通知
      }), 打点 && /*#__PURE__*/jsxRuntimeExports.jsx(打点框, {
        会话号: 会话号,
        锚seq: 锚seq,
        关: () => 设打点(false)
      })]
    }), document.body)]
  });
}// 对话里的检查点入口（2026-12-27）：一份轮询喂顶部胶囊和每条用户话下面的锚点小签。
function 用检查点列表(会话号 = '', 忙 = false) {
  const [表, 设表] = reactExports.useState(null);
  const 拉 = reactExports.useCallback(async () => {
    try {
      // 2026-12-31：拉全部会话的点。会话号按天变，按会话筛会让昨天的检查点第二天看不见；
      // 会话只在下面消息小签那一层筛。
      const d = await 调检查点('/checkpoints/list?limit=200');
      设表(d);
    } catch {/* 宿主没起或老接口：安静收起，不耽误聊天 */}
  }, [会话号]);
  reactExports.useEffect(() => {
    拉();
  }, [拉]);
  reactExports.useEffect(() => {
    const 钟 = setInterval(拉, 8000);
    const 退 = 订检查点(ev => {
      if (ev?.类型 === '刷新' || ev?.kind === 'checkpoint') 拉();
    });
    return () => {
      clearInterval(钟);
      退();
    };
  }, [拉]);
  reactExports.useEffect(() => {
    if (!忙) 拉();
  }, [忙, 拉]);
  return 表;
}
function 检查点条({
  表 = null,
  去检查点 = null,
  会话号 = '',
  通知 = null
}) {
  if (!表) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "cpentry cpentry-top",
    children: /*#__PURE__*/jsxRuntimeExports.jsx(检查点入口, {
      变体: "顶部",
      表: 表,
      去检查点: 去检查点,
      会话号: 会话号,
      通知: 通知
    })
  });
}

/** 挂在产生它的那条用户话下面；只看本会话、本锚点。 */
function 消息检查点条({
  表 = null,
  锚seq = null,
  去检查点 = null,
  会话号 = '',
  通知 = null
}) {
  if (!表 || 锚seq === null || 锚seq === undefined) return null;
  const 本会话 = String(会话号 ?? '');
  const 点们 = (Array.isArray(表.points) ? 表.points : []).filter(p => p && p.anchorSeq !== null && p.anchorSeq !== undefined && Number(p.anchorSeq) === Number(锚seq) && (String(p.session ?? '') === '' || String(p.session) === 本会话));
  if (点们.length === 0) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "cpmsgs",
    children: /*#__PURE__*/jsxRuntimeExports.jsx(检查点入口, {
      变体: "消息",
      表: 表,
      点们: 点们,
      锚seq: 锚seq,
      去检查点: 去检查点,
      会话号: 会话号,
      通知: 通知
    })
  });
}// 上下文占用气泡（2026-12-02 照 DSH 做的）：
// 点底部那个「上下文 xx k」弹出来——已用多少 / 窗口多少、一条分段进度条，
// 下面三行：系统提示词、工具定义、对话消息各占多少。
const 万 = n => n >= 10000 ? (n / 10000).toFixed(0) + '万' : String(Math.round(n));
function 上下文占用({
  已用
}) {
  const [开, 设开] = reactExports.useState(false);
  const {
    数据: 数,
    重取
  } = 用数据('上下文用量', '/usage');
  const 盒 = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!开) return;
    重取(); // 点开才要最新的；没点开就吃仓里那份
    const 按 = e => {
      if (盒.current && !盒.current.contains(e.target)) 设开(false);
    };
    document.addEventListener('mousedown', 按);
    return () => {
      document.removeEventListener('mousedown', 按);
    };
  }, [开, 重取]);
  const 窗口 = Number(数?.窗口) || 1000000;
  const 用 = Number(数?.已用) || Number(已用) || 0;
  const 百分比 = 窗口 > 0 ? Math.round(用 / 窗口 * 100) : 0;
  const 系统 = Number(数?.系统) || 0;
  const 工具 = Number(数?.工具) || 0;
  const 对话 = Number(数?.对话) || 0;
  const 其他 = Number(数?.其他) || 0;
  const 总 = 系统 + 工具 + 对话 + 其他 || 1;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
    className: "ctxwrap",
    ref: 盒,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      className: "ctxbtn",
      onClick: () => 设开(v => !v),
      title: "看上下文都花在哪了",
      children: ["上下文 ", 万(用), "\u3000", 百分比, "%"]
    }), 开 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "ctxpop",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxhead",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          children: ["上下文已用 ", /*#__PURE__*/jsxRuntimeExports.jsxs("b", {
            children: [百分比, "%"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "dim",
          children: [万(用), " / ", 万(窗口)]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxbar",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "s",
          style: {
            width: 系统 / 总 * 100 + '%'
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "t",
          style: {
            width: 工具 / 总 * 100 + '%'
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "d",
          style: {
            width: 对话 / 总 * 100 + '%'
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "o",
          style: {
            width: 其他 / 总 * 100 + '%'
          }
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "s"
        }), "系统提示词", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: 万(系统)
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "t"
        }), "工具定义", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: 万(工具)
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "d"
        }), "对话消息", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: 万(对话)
        })]
      }), 其他 > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "ctxrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "o"
        }), "其他（估算差额）", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: 万(其他)
        })]
      })]
    })]
  });
}// 后台任务条（2026-12-24）：输入框上方的一条，默认收起成一个条，点了才展开。
//
// 为什么默认收起：一轮跑下来输入区已经很挤了，面板不该天天占地方。
// 但任务会自己冒出来（命令跑满两分钟自动转后台），所以收着的时候也隔几秒看一眼。
//
// 只读：卡里没有「停」。要停哪一个，跟长命说一声（它有 stop_job）——
// 停任务走主脑的工具才留得下账，面板自己杀进程就成了另一条没有账的路。
const 键$1 = '后台任务';
const 地址 = '/jobs';

/** 秒 → 人话：46 秒 / 1 分 26 秒。算不出来（任务被中断）就直说，不编。 */
function 时长(秒) {
  if (秒 === null || 秒 === undefined) return '时长不明';
  const s = Math.max(0, Math.round(Number(秒) || 0));
  if (s < 60) return s + ' 秒';
  return Math.floor(s / 60) + ' 分 ' + s % 60 + ' 秒';
}

/** 状态 → 样式类：跑着 / 完了 / 其余（出错、被杀、中断）都算「不好」。 */
function 态类(任务) {
  if (任务?.跑着 === true) return ' run';
  if (String(任务?.状态 ?? '').startsWith('完了')) return ' ok';
  return ' bad';
}
function 后台任务条() {
  const {
    数据
  } = 用数据(键$1, 地址, {
    保鲜: 2000
  });
  const [开, 设开] = reactExports.useState(false);
  const [展开的, 设展开的] = reactExports.useState('');
  const [输出们, 设输出们] = reactExports.useState({});
  const 任务们 = Array.isArray(数据?.任务们) ? 数据.任务们 : [];
  const 跑着 = 任务们.filter(x => x?.跑着 === true).length;

  // 收着的时候 5 秒看一眼，展开的时候 2 秒——任务在跑，数字得跟着动。
  reactExports.useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return;
    const 间隔 = 开 ? 2000 : 5000;
    const 表 = setInterval(() => {
      取一次(键$1, 地址, {
        保鲜: 1000
      });
    }, 间隔);
    return () => clearInterval(表);
  }, [开]);

  // 展开的那一刻马上取一次，别让用户等轮询
  reactExports.useEffect(() => {
    if (开) 取一次(键$1, 地址, {
      强制: true
    });
  }, [开]);
  const 看输出 = async 编号 => {
    if (展开的 === 编号) {
      设展开的('');
      return;
    }
    设展开的(编号);
    try {
      const r = await fetch(接口('/job?id=' + encodeURIComponent(编号)));
      const j = await r.json();
      const 文 = j?.ok === true ? String(j.输出 ?? '') : '（' + String(j?.错误 ?? '读不到') + '）';
      设输出们(旧 => ({
        ...旧,
        [编号]: 文
      }));
    } catch (e) {
      设输出们(旧 => ({
        ...旧,
        [编号]: '（读不到）'
      }));
      静默(e, '部件-任务');
    }
  };

  // 只有在跑的任务才常驻（2026-12-24）：一条不动的条占着地方，
  // 让人以为有事在跑。跑完了就收起来；用户自己点开过就还留着。
  if (跑着 === 0 && !开) return null;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "jobwrap",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      type: "button",
      className: "jobbar",
      onClick: () => 设开(!开),
      "aria-expanded": 开,
      title: "后台任务（只读）。要停哪一个，跟长命说一声。",
      children: [开 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
        size: 13
      }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
        size: 13
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "jobbar-t",
        children: "后台任务"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: 'jobbar-n' + (跑着 > 0 ? ' run' : ''),
        children: 跑着 > 0 ? 跑着 + ' 个在跑' : '没有在跑的'
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "jobbar-c",
        children: [任务们.length, " 条"]
      })]
    }), 开 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "jobcard",
      children: [任务们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "jobempty",
        children: "现在没有后台任务。"
      }) : 任务们.map(x => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "jobrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          type: "button",
          className: "jobhead",
          onClick: () => 看输出(x.编号),
          title: x.命令,
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'jobst' + 态类(x),
            children: x.状态
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "jobcmd",
            children: x.命令
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "jobsec",
            children: 时长(x.跑了秒)
          })]
        }), 展开的 === x.编号 && /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
          className: "jobout",
          children: 输出们[x.编号] ?? '（读取中……）'
        })]
      }, x.编号)), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "jobhint",
        children: "只读。要停哪一个，跟长命说一声（它有 stop_job）。"
      })]
    })]
  });
}// 模型切换（2026-12-02 照 DSH）：输入框里一个小胶囊，点开列模型，选一个就切。
// 2026-12-24：选中哪个模型，就跟着换到拥有它的那条接口（地址、钥匙、适配器一起走）。
// 以前这里只改模型名，钥匙还是旧那家的——选了别家服务商的模型必然调不通。
function 模型切换() {
  const [开, 设开] = reactExports.useState(false);
  const {
    数据: 表数
  } = 用数据('模型表', '/models');
  const 表 = 表数 ?? {
    models: [],
    default: '',
    归属: {}
  };
  // 归属：模型名 → 接口名（服务端给的，2026-12-24）
  const 归属 = 表.归属 ?? {};
  const 盒 = reactExports.useRef(null);
  reactExports.useEffect(() => {
    if (!开) return;
    const 按 = e => {
      if (盒.current && !盒.current.contains(e.target)) 设开(false);
    };
    document.addEventListener('mousedown', 按);
    return () => document.removeEventListener('mousedown', 按);
  }, [开]);
  const 切 = async 名 => {
    设开(false);
    try {
      const r = await fetch(接口('/model/set'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名
        })
      });
      const j = await r.json();
      if (j.ok) {
        // 服务端已经把默认接口换到那条去了（地址、钥匙跟着走）。
        // 先按回包更新本地显示，再拉一次服务端的真值。
        写数据('模型表', {
          ...表,
          default: j.默认 ?? 名
        });
        await 取一次('模型表', '/models', {
          强制: true
        });
        await 取一次('配置', '/config', {
          强制: true
        });
        // 团队页顶上那条主脑状态条跟着换（2026-12-24）：角色表作废，下次进团队页现取。
        作废数据('角色表');
      }
    } catch (e) {
      静默(e, '部件-模型');
    }
  };
  const 当前 = 表.default || '—';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
    className: "modelwrap",
    ref: 盒,
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      className: "modelchip",
      onClick: () => 设开(v => !v),
      title: "切模型（换个模型 = 换到那条接口）",
      children: [当前, /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "caret",
        children: "▾"
      })]
    }), 开 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "modelpop",
      children: [表.models.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "mi dim",
        children: "还没配接口"
      }), 表.models.map(x => {
        // 接口给的是字符串数组；将来要是给对象，这两种都认（2026-12-02）
        const 名 = typeof x === 'string' ? x : String(x?.名 ?? '');
        const 实际 = typeof x === 'string' ? '' : String(x?.模型 ?? '');
        // 这一行模型归哪条接口——选中它就换到那条接口（2026-12-24）
        const 走哪 = String(归属[名] ?? 实际 ?? '');
        return /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          className: 'mi' + (名 === 当前 ? ' on' : ''),
          onClick: () => 切(名),
          title: 走哪 !== '' ? '走 ' + 走哪 + ' 这条接口' : '',
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "mn",
            children: 名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "mm",
            children: 走哪
          })]
        }, 名);
      })]
    })]
  });
}// 输入区（2026-12-01 从 App.jsx 拆出来）：输入框、麦克风、发送、待发附件、底部数字。
// 只管画和收事件；发消息、录音这些动作都由壳传进来。
function 插件档位() {
  const {
    数据
  } = 用数据('插件档位', '/plugin-tier', {
    保鲜: 3000
  });
  reactExports.useEffect(() => {
    if (typeof globalThis.fetch !== 'function') return;
    const 表 = setInterval(() => {
      取一次('插件档位', '/plugin-tier', {
        保鲜: 3000
      });
    }, 3000);
    return () => clearInterval(表);
  }, []);
  const 首启 = 数据?.首启 ?? null;
  const 档 = 数据?.档位 ?? null;
  if (档 === null && 首启?.搬家 !== true) return null;
  const 名 = String(档?.档位 ?? '未知');
  const 弱 = 名 === '放行' || 名 === '混合';
  const 搬 = 首启?.搬家 === true;
  return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
    className: 'plugintag' + (弱 ? ' plain' : ''),
    title: '插件档位：' + 名 + (档?.原因 ? '（' + 档?.原因 + '）' : '') + '。外来代码整段关在哪一档。',
    children: 搬 ? '路径已重设' : '插件 ' + 名
  });
}

/** 沙箱档位（2026-12-06）：跟 DSH 一样三档，点了立刻生效。 */
function 沙箱档位() {
  const {
    数据: 档数
  } = 用数据('沙箱', '/sandbox', {
    保鲜: 3000
  });
  const 档 = 档数 ? 档数.开 === false ? 'full' : 档数.模式 === 'read-only' ? 'read-only' : 'workspace-write' : null;
  const [开菜单, 设开菜单] = reactExports.useState(false);
  const [待确认, 设待确认] = reactExports.useState(null);
  const 名字 = {
    'read-only': '仅可查看',
    'workspace-write': '工作区内修改',
    full: '完全权限'
  };
  // 三档各是什么、能写到哪儿：开源出去以后，别人拿到手得自己看得懂、自己能选。
  const 说明 = {
    'read-only': '命令只能读。写、删一律拒绝——工作区和长命自己的目录都不给写。',
    'workspace-write': '命令能写工作区，还能写长命自己的几个目录（家、日志、临时、小宿主）。别处一律拒绝。',
    full: '写保护全拆：工作区以外的写、删也放行。只在非用不可时开，用完切回来。'
  };
  reactExports.useEffect(() => {
    // 假浏览器里没有 fetch，别为这个崩掉整个输入区
    if (typeof globalThis.fetch !== 'function') return;
    // 轮询（2026-12-08）：我这边拨开/关回沙箱，界面上那个档位标识要跟着变
    const 表 = setInterval(() => {
      取一次('沙箱', '/sandbox', {
        保鲜: 3000
      });
    }, 3000);
    return () => clearInterval(表);
  }, []);
  // 点菜单外面就收起（2026-12-13）：菜单开了不走开，那颗标签还压在那儿。
  reactExports.useEffect(() => {
    if (!开菜单) return;
    const 按 = e => {
      if (!e.target?.closest?.('.sandboxtagwrap')) 设开菜单(false);
    };
    document.addEventListener('mousedown', 按);
    return () => document.removeEventListener('mousedown', 按);
  }, [开菜单]);
  const 切 = async 要 => {
    设开菜单(false);
    // 切档要人点一下（2026-12-08）：换成自己的确认框；工具碰不到端口，拿不到令牌。
    设待确认(要);
  };
  const 真切 = async 要 => {
    设待确认(null);
    try {
      const t = await fetch(接口('/sandbox/token')).then(r => r.ok ? r.json() : null).catch(() => null);
      if (!t?.令牌) return;
      const r = await fetch(接口('/sandbox/mode'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          模式: 要,
          令牌: t.令牌
        })
      });
      if (r.ok) await 取一次('沙箱', '/sandbox', {
        强制: true
      }); // 以服务端为准，插件页也跟着变
    } catch (e) {
      静默(e, '部件-输入');
    }
  };
  const 当前 = 档 ?? 'workspace-write';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
    className: "sandboxtagwrap",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
      type: "button",
      className: 'sandboxtag' + (当前 === 'full' ? ' full' : ''),
      onClick: () => 设开菜单(v => !v),
      title: '文件沙箱：' + (名字[当前] ?? 当前) + '（点一下换档）',
      "aria-haspopup": "menu",
      "aria-expanded": 开菜单,
      children: [当前 === 'full' ? '⚠' : 当前 === 'read-only' ? '◇' : '▸', " ", 名字[当前]]
    }), 开菜单 && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
      className: "sandmenu",
      role: "menu",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sandmenu-h",
        children: "文件沙箱 · 你的命令能写哪儿"
      }), ['read-only', 'workspace-write', 'full'].map(k => /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        role: "menuitem",
        className: 当前 === k ? 'on' : '',
        onClick: () => 切(k),
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "nm",
          children: [名字[k], 当前 === k ? ' ✓' : '']
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "ds",
          children: 说明[k]
        })]
      }, k)), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "sandmenu-w",
        children: ["工作区：", String(档数?.工作区 ?? '（读不到）')]
      })]
    }), 待确认 !== null && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sandboxmask",
      onClick: () => 设待确认(null),
      children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sandboxmodal",
        onClick: e => e.stopPropagation(),
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "head",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "title",
            children: ["切到「", 名字[待确认], "」"]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "from",
            children: ["当前 · ", 名字[当前]]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "desc",
            children: 待确认 === 'full' ? '这一档等于把写保护拆了：工作区外的写、删都会放行。只在非用不可时开，用完切回来。' : 待确认 === 'read-only' ? '切完立刻生效。这一档命令只能读；要动别处的写、删会先问你，你点头才放行那一次。' : '切完立刻生效。这一档能写工作区和长命自己的几个目录；要动别处会先问你。'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "acts",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
            onClick: () => 设待确认(null),
            children: "取消"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: 待确认 === 'full' ? 'danger' : 'pri',
            onClick: () => 真切(待确认),
            children: 待确认 === 'full' ? '确认切换' : '确定'
          })]
        })]
      })
    })]
  });
}
function 输入区({
  文件们,
  设文件们,
  图片们,
  设图片们,
  输入,
  设输入,
  粘贴进来,
  拖进来,
  预览附件,
  在听,
  停下听,
  开始听,
  忙,
  叫停,
  发,
  用量,
  自动念,
  设自动念,
  专注 = 0,
  改专注 = () => {},
  干活档 = false,
  设干活档 = () => {},
  目标档 = false,
  设目标档 = () => {}
}) {
  // 模式三档（2026-12-24 再定调）：以前是两个互相排斥的开关平铺在提示行里，
  // 看不出是三档，也看不出互斥。现在收成一个分段控件，当前档一眼可见。
  const 设档 = 档 => {
    const 干活 = 档 === 'work';
    const 目标 = 档 === 'goal';
    设干活档(干活);
    设目标档(目标);
    localStorage.setItem('干活档', 干活 ? '开' : '关');
    localStorage.setItem('目标档', 目标 ? '开' : '关');
  };
  // 识别输入里的 Windows 绝对路径（2026-12-02）：会提示「已识别」，发送时自动带上
  const 路径们 = (String(输入 ?? '').match(/[A-Za-z]:\\[^\s"'<>|]+/g) ?? []).slice(0, 6);
  return /*#__PURE__*/jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, {
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "foot",
      children: [文件们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "pending",
        children: 文件们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "pendfile",
          role: "button",
          tabIndex: 0,
          title: '点开在右侧工作台预览：' + x.路径,
          onClick: () => void 预览附件?.(x),
          onKeyDown: e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              void 预览附件?.(x);
            }
          },
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            title: x.路径,
            children: x.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "p",
            children: x.路径
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            title: "移除",
            onClick: e => {
              e.stopPropagation();
              设文件们(旧 => 旧.filter((_, j) => j !== i));
            },
            children: "×"
          })]
        }, i))
      }), 图片们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "pending",
        children: 图片们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "pend",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("img", {
            src: 接口('/file?path=' + encodeURIComponent(x.路径)),
            alt: x.名,
            title: '点开在右侧工作台预览：' + x.名,
            onClick: () => void 预览附件?.(x)
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            title: "移除",
            onClick: e => {
              e.stopPropagation();
              设图片们(旧 => 旧.filter((_, j) => j !== i));
            },
            children: "×"
          })]
        }, i))
      }), 路径们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "pathchips",
        children: 路径们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "pathchip",
          title: x,
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
            size: 15
          }), " ", x.split(/[\\/]/).pop()]
        }, i))
      }), /*#__PURE__*/jsxRuntimeExports.jsx(后台任务条, {}), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "composer",
        onDragOver: e => {
          e.preventDefault();
        },
        onDrop: e => {
          e.preventDefault();
          e.stopPropagation();
          拖进来(e);
        },
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
          value: 输入,
          rows: 1,
          onPaste: 粘贴进来,
          placeholder: "说点什么……",
          onChange: e => 设输入(e.target.value),
          onKeyDown: e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              if (!忙) 发();
            }
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "composerbar",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "composerleft",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx(模型切换, {}), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
              className: 'micbtn' + (在听 ? ' on' : ''),
              onClick: () => 在听 ? 停下听() : 开始听(),
              title: 在听 ? '说完点一下' : '点一下开始说',
              children: /*#__PURE__*/jsxRuntimeExports.jsx(Mic, {
                size: 19
              })
            }), /*#__PURE__*/jsxRuntimeExports.jsx(沙箱档位, {}), /*#__PURE__*/jsxRuntimeExports.jsx(插件档位, {})]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "sendbtn",
            onClick: 忙 ? 叫停 : () => 发(),
            disabled: !忙 && 输入.trim() === '' && 图片们.length === 0 && 文件们.length === 0,
            title: 忙 ? '按一下让它停' : '回车发送',
            children: 忙 ? /*#__PURE__*/jsxRuntimeExports.jsx(Square, {
              size: 16
            }) : /*#__PURE__*/jsxRuntimeExports.jsx(ArrowUp, {
              size: 19
            })
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "modebar",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "modepick",
          role: "group",
          "aria-label": "跑哪一档",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: !干活档 && !目标档 ? 'on' : '',
            onClick: () => 设档('chat'),
            title: "普通对话",
            children: "对话"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: 干活档 ? 'on' : '',
            onClick: () => 设档('work'),
            title: "干活档：改文件会先验证再收工。",
            children: "干活"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: 目标档 ? 'on' : '',
            onClick: () => 设档('goal'),
            title: "目标档：先拆计划，再一步步干，每步打勾。",
            children: "目标"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "sp"
        }), 用量 !== null && /*#__PURE__*/jsxRuntimeExports.jsx(上下文占用, {
          已用: 用量.上下文
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
          className: "moremenu",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("summary", {
            title: "这一轮的数、专注、朗读",
            children: "⋯"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "menuitems",
            children: [用量 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "mrow",
              children: "这一轮还没有数"
            }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
              children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "mrow",
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  children: "速度"
                }), /*#__PURE__*/jsxRuntimeExports.jsxs("b", {
                  children: [用量.速度, " tok/s"]
                })]
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "mrow",
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  children: "第几轮"
                }), /*#__PURE__*/jsxRuntimeExports.jsx("b", {
                  children: 用量.轮
                })]
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "mrow",
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  children: "提示 / 输出"
                }), /*#__PURE__*/jsxRuntimeExports.jsxs("b", {
                  children: [用量.提示, " / ", 用量.完成]
                })]
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "mrow",
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  children: "缓存命中"
                }), /*#__PURE__*/jsxRuntimeExports.jsxs("b", {
                  children: [用量.提示 > 0 ? ((用量.命中 ?? 0) / 用量.提示 * 100).toFixed(1) : '0.0', "%"]
                })]
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "mrow",
                children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  children: "这一轮用时"
                }), /*#__PURE__*/jsxRuntimeExports.jsxs("b", {
                  children: [(用量.毫秒 / 1000).toFixed(1), "s"]
                })]
              })]
            }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "msep"
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
              className: "mrow",
              onClick: () => 改专注(专注 === 0 ? 1 : 专注 === 1 ? 2 : 0),
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                children: "专注"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("b", {
                children: 专注 === 0 ? '关' : 专注 === 1 ? '收掉右栏' : '全屏'
              })]
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
              className: "mrow",
              onClick: () => {
                const 新 = !自动念;
                设自动念(新);
                localStorage.setItem('自动念', 新 ? '开' : '关');
              },
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                children: "说完自动念"
              }), /*#__PURE__*/jsxRuntimeExports.jsx("b", {
                children: 自动念 ? '开' : '关'
              })]
            }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "msep"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "mrow",
              children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                children: "回车发送，Shift+回车换行"
              })
            })]
          })]
        })]
      })]
    })
  });
}// 审查页签的数据整形（2026-12-25 · M4）：统一 diff → 能画的块（文件 / 块 / 行），以及「未改行折叠」。
// 纯函数，不碰 React / DOM，能直接进 node --test。

const 块头 = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/;

/** 把 git 的统一 diff 文本拆成文件 → 块 → 行。行上带旧/新行号，增删着色靠 型。 */
function 解析补丁(文本) {
  const 行们 = String(文本 ?? '').split('\n');
  const 文件们 = [];
  let 文件 = null;
  let 块 = null;
  let 旧号 = 0;
  let 新号 = 0;
  let 加 = 0;
  let 减 = 0;
  let 在块头前 = true;
  const 保文件 = () => {
    if (文件 === null) {
      文件 = {
        名: '',
        旧名: '',
        新名: '',
        块们: []
      };
      文件们.push(文件);
    }
    return 文件;
  };
  for (const 行 of 行们) {
    if (行 === '') continue;
    if (行.startsWith('diff --git ')) {
      文件 = {
        名: '',
        旧名: '',
        新名: '',
        块们: []
      };
      文件们.push(文件);
      块 = null;
      在块头前 = true;
      const m = /^diff --git a\/(.+?) b\/(.+)$/.exec(行);
      if (m !== null) {
        文件.旧名 = m[1];
        文件.新名 = m[2];
        文件.名 = m[2];
      }
      continue;
    }
    if (行.startsWith('--- ')) {
      const f = 保文件();
      if (在块头前) {
        const p = 行.slice(4).trim();
        if (p !== '/dev/null') f.旧名 = p.replace(/^a\//, '');
        if (f.名 === '') f.名 = f.旧名;
      }
      continue;
    }
    if (行.startsWith('+++ ')) {
      const f = 保文件();
      if (在块头前) {
        const p = 行.slice(4).trim();
        if (p !== '/dev/null') {
          f.新名 = p.replace(/^b\//, '');
          f.名 = f.新名;
        }
      }
      continue;
    }
    const m = 块头.exec(行);
    if (m !== null) {
      const f = 保文件();
      在块头前 = false;
      块 = {
        头: 行,
        注: String(m[5] ?? '').trim(),
        旧起: Number(m[1]),
        旧数: m[2] === undefined ? 1 : Number(m[2]),
        新起: Number(m[3]),
        新数: m[4] === undefined ? 1 : Number(m[4]),
        行们: []
      };
      f.块们.push(块);
      旧号 = 块.旧起;
      新号 = 块.新起;
      continue;
    }
    if (块 === null) continue;
    if (行.startsWith('\\')) {
      块.行们.push({
        型: '标',
        旧: null,
        新: null,
        文: 行
      });
      continue;
    }
    const 头字 = 行[0];
    if (头字 === '+') {
      块.行们.push({
        型: '加',
        旧: null,
        新: 新号,
        文: 行.slice(1)
      });
      新号 += 1;
      加 += 1;
    } else if (头字 === '-') {
      块.行们.push({
        型: '减',
        旧: 旧号,
        新: null,
        文: 行.slice(1)
      });
      旧号 += 1;
      减 += 1;
    } else if (头字 === ' ') {
      块.行们.push({
        型: '平',
        旧: 旧号,
        新: 新号,
        文: 行.slice(1)
      });
      旧号 += 1;
      新号 += 1;
    }
  }
  return {
    文件们: 文件们.filter(f => f.块们.length > 0 || f.名 !== ''),
    加,
    减
  };
}

/** 把一块里长串没改的行折起来：只露头尾「边」行，中间的可点开。 */
function 折行(行们, {
  边 = 2,
  门槛 = 6
} = {}) {
  const 出 = [];
  const 列 = Array.isArray(行们) ? 行们 : [];
  let i = 0;
  while (i < 列.length) {
    const 行 = 列[i];
    if (行?.型 !== '平') {
      出.push({
        型: '行',
        行
      });
      i += 1;
      continue;
    }
    let j = i;
    while (j < 列.length && 列[j]?.型 === '平') j += 1;
    const 数 = j - i;
    if (数 > 门槛 && 数 > 边 * 2) {
      for (let k = i; k < i + 边; k += 1) 出.push({
        型: '行',
        行: 列[k]
      });
      出.push({
        型: '折',
        数: 数 - 边 * 2,
        行们: 列.slice(i + 边, j - 边)
      });
      for (let k = j - 边; k < j; k += 1) 出.push({
        型: '行',
        行: 列[k]
      });
    } else {
      for (let k = i; k < j; k += 1) 出.push({
        型: '行',
        行: 列[k]
      });
    }
    i = j;
  }
  return 出;
}// 审查页签（2026-12-25 · M4）：统一 diff 渲染——增删着色、旧/新行号、折叠未改块。
// 数据来自宿主 /diff：git diff（单个文件或整个仓库）或两份文本对比。
function 改动址(页签) {
  if (页签?.旧路径 && 页签?.新路径) {
    return '/diff?旧=' + encodeURIComponent(页签.旧路径) + '&新=' + encodeURIComponent(页签.新路径);
  }
  const 部 = [];
  if (页签?.路径) 部.push('path=' + encodeURIComponent(页签.路径));
  部.push('base=' + encodeURIComponent(页签?.基准 || 'HEAD'));
  return '/diff?' + 部.join('&');
}
function 行({
  件
}) {
  const 类 = 件.型 === '加' ? 'wj-row wj-add' : 件.型 === '减' ? 'wj-row wj-del' : 件.型 === '标' ? 'wj-row wj-meta' : 'wj-row wj-ctx';
  const 号 = 件.型 === '加' ? '+' : 件.型 === '减' ? '-' : 件.型 === '标' ? '\\' : ' ';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: 类,
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "wj-no",
      children: 件.旧 ?? ''
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "wj-no",
      children: 件.新 ?? ''
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "wj-sign",
      children: 号
    }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "wj-code",
      children: 件.文 === '' ? ' ' : 件.文
    })]
  });
}
function 审查看({
  页签
}) {
  const [数据, 设数据] = reactExports.useState(null);
  const [忙, 设忙] = reactExports.useState(false);
  const [错, 设错] = reactExports.useState('');
  const [展, 设展] = reactExports.useState(() => new Set());
  const [折块, 设折块] = reactExports.useState(() => new Set());
  const 址串 = 改动址(页签);
  const 载 = reactExports.useCallback(async () => {
    设忙(true);
    设错('');
    try {
      const r = await fetch(接口(址串));
      const d = await r.json();
      if (!d || !d.ok) {
        设数据(null);
        设错(String(d?.错误 ?? '读不到改动'));
        return;
      }
      设数据(d);
    } catch (e) {
      设数据(null);
      设错(String(e?.message ?? e));
    } finally {
      设忙(false);
    }
  }, [址串]);
  reactExports.useEffect(() => {
    设数据(null);
    设展(new Set());
    设折块(new Set());
    void 载();
  }, [载]);
  const 解析 = reactExports.useMemo(() => 解析补丁(数据?.补丁 ?? ''), [数据?.补丁]);
  const 换展开 = 键 => 设展(旧 => {
    const 新 = new Set(旧);
    if (新.has(键)) 新.delete(键);else 新.add(键);
    return 新;
  });
  const 换折块 = 键 => 设折块(旧 => {
    const 新 = new Set(旧);
    if (新.has(键)) 新.delete(键);else 新.add(键);
    return 新;
  });
  const 基准文 = 页签?.基准 === '两版' ? '两版对比' : '基准 ' + (页签?.基准 || 'HEAD');
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wj",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wj-bar",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "wj-stat",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "wj-plus",
          children: ["＋", 数据?.加 ?? 0]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "wj-minus",
          children: ["－", 数据?.减 ?? 0]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "wj-ref",
        children: 基准文
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "wj-space"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        type: "button",
        className: "wj-refresh",
        onClick: () => void 载(),
        disabled: 忙,
        title: "重新读改动",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(RefreshCw, {
          size: 13
        }), " 刷新"]
      })]
    }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-err",
      children: ["读不了改动：", 错]
    }), 忙 && 数据 === null && 错 === '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-hint",
      children: "正在读改动……"
    }), 数据 !== null && 解析.文件们.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-hint",
      children: ["没有改动（", 基准文, "）。"]
    }), 数据?.截了 === true && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-note",
      children: "改动太长，只显示前 40 万字。"
    }), 数据 !== null && 解析.文件们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wj-scroll",
      children: 解析.文件们.map((f, fi) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "wj-filewrap",
        children: [解析.文件们.length > 1 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "wj-file",
          children: f.名 || '文件 ' + (fi + 1)
        }), f.块们.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "wb-hint",
          children: "这个文件的改动不能按行显示（可能是二进制或只剩模式变化）。"
        }), f.块们.map((块, hi) => {
          const 键 = fi + '-' + hi;
          const 收 = 折块.has(键);
          const 上块 = hi > 0 ? f.块们[hi - 1] : null;
          const 上末 = 上块 === null ? 0 : 上块.旧数 > 0 ? 上块.旧起 + 上块.旧数 - 1 : 上块.旧起;
          const 间 = 上块 === null ? 0 : 块.旧起 - 上末 - 1;
          const 段们 = 折行(块.行们);
          return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "wj-hunkwrap",
            children: [间 > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: "wj-gap",
              children: ["⋯ 中间 ", 间, " 行未改（折叠）"]
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
              type: "button",
              className: 'wj-hunk' + (收 ? ' folded' : ''),
              onClick: () => 换折块(键),
              title: 收 ? '展开这一块' : '收起这一块',
              children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
                className: "wj-hunk-t",
                children: 块.头
              }), 块.注 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                className: "wj-hunk-c",
                children: 块.注
              })]
            }), !收 && 段们.map((段, si) => {
              if (段.型 === '折') {
                const 折键 = 键 + '-折' + si;
                if (展.has(折键)) {
                  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
                    children: 段.行们.map((行件, ri) => /*#__PURE__*/jsxRuntimeExports.jsx(行, {
                      件: 行件
                    }, ri))
                  }, si);
                }
                return /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
                  type: "button",
                  className: "wj-fold",
                  onClick: () => 换展开(折键),
                  title: "展开未改的这几行",
                  children: ["⋯ 折叠 ", 段.数, " 行未改（点开）"]
                }, si);
              }
              return /*#__PURE__*/jsxRuntimeExports.jsx(行, {
                件: 段.行
              }, si);
            })]
          }, hi);
        })]
      }, fi))
    })]
  });
}// 代码高亮组件（2026-12-27）：只给纯文本预览用；命中才着色，其余保持原纯文 <pre>。
const 洗净 = html => purify_default.sanitize(html, {
  ALLOWED_TAGS: ['span'],
  ALLOWED_ATTR: ['class'],
  ALLOW_DATA_ATTR: false
});
const 高亮代码 = /*#__PURE__*/reactExports.memo(function 高亮代码({
  代码 = '',
  语言 = null
}) {
  const 着色 = reactExports.useMemo(() => {
    const 名 = 按标注认语言(语言);
    if (!名) return null;
    const 得 = 着色源码(代码, 名);
    return 得.已着色 ? {
      语言: 名,
      html: 洗净(得.html)
    } : null;
  }, [代码, 语言]);
  if (!着色) return /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
    className: "pvpre",
    children: 代码
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
    className: "pvpre 高亮代码",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("code", {
      className: 'hljs language-' + 着色.语言,
      dangerouslySetInnerHTML: {
        __html: 着色.html
      }
    })
  });
});// 工作台渲染器（2026-12-25 · M0 起步，M1 扩产物）：按页签的种分派。
// md / html / svg / 图片 / 文本；M1 加 pdf / docx / xlsx / pptx（文字版）/ 音视频 / 二进制。
// 重型库（JSZip、docx-preview、SheetJS）不打进主包：用到才从 /vendor 动态拉。
const 脚本们 = new Map();

/** 按需载一个 /vendor 下的脚本，返回它挂在 window 上的全局对象。 */
function 载脚本(文件, 全局名) {
  if (typeof window !== 'undefined' && window[全局名]) return Promise.resolve(window[全局名]);
  if (脚本们.has(文件)) return 脚本们.get(文件);
  const p = new Promise((好, 坏) => {
    if (typeof document === 'undefined') {
      坏(new Error('没有页面环境'));
      return;
    }
    const 签 = document.createElement('script');
    签.src = 接口('/vendor/' + 文件);
    签.async = true;
    签.onload = () => {
      if (window[全局名]) 好(window[全局名]);else 坏(new Error('脚本载入了，但没找到 ' + 全局名));
    };
    签.onerror = () => {
      脚本们.delete(文件);
      坏(new Error('脚本载不起来：' + 文件));
    };
    document.head.appendChild(签);
  });
  脚本们.set(文件, p);
  return p;
}
function 打开按钮({
  路径,
  标签 = '用系统程序打开'
}) {
  const 壳 = typeof window !== 'undefined' ? window.壳 : undefined;
  const [错, 设错] = reactExports.useState('');
  const [忙, 设忙] = reactExports.useState(false);
  if (!壳 || typeof 壳.打开文件 !== 'function') {
    return /*#__PURE__*/jsxRuntimeExports.jsx("span", {
      className: "wb-shot",
      children: "（要在桌面壳里才能用系统程序打开）"
    });
  }
  const 点 = async () => {
    设忙(true);
    设错('');
    try {
      const r = await 壳.打开文件(路径 ?? '');
      if (r && r.ok === false) 设错(r.错误 || '没打开');
    } catch (e) {
      设错(String(e?.message ?? e));
    } finally {
      设忙(false);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
    className: "wb-openwrap",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
      type: "button",
      className: "wb-openbtn",
      disabled: 忙,
      onClick: 点,
      children: 标签
    }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
      className: "wb-err",
      children: [" ", 错]
    })]
  });
}
function Pdf看({
  页签
}) {
  const 帧 = reactExports.useRef(null);
  const [空, 设空] = reactExports.useState(false);
  const 路径 = 页签.路径 ?? '';
  const 文件址 = 接口('/file?path=' + encodeURIComponent(路径));
  reactExports.useEffect(() => {
    设空(false);
    // 有些环境（没开 PDF 插件的 Electron）iframe 会一片空白，2 秒后还是空的就明说
    const 时 = setTimeout(() => {
      try {
        const 内 = 帧.current?.contentDocument;
        if (内 && 内.body && 内.body.innerHTML.trim() === '' && !内.querySelector('embed, object')) 设空(true);
      } catch (e) {/* 读不到说明阅读器起了，别乱报 */}
    }, 1500);
    return () => clearTimeout(时);
  }, [路径]);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-pdfwrap",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("iframe", {
      ref: 帧,
      className: "pvframe wb-pdf",
      title: 页签.标题 ?? 'PDF',
      src: 文件址
    }), 空 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-note",
      children: ["这个环境没开 PDF 阅读器，这里看不了；", /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
        路径: 路径
      })]
    })]
  });
}
function Docx看({
  页签
}) {
  const 盒 = reactExports.useRef(null);
  const [错, 设错] = reactExports.useState('');
  const [忙, 设忙] = reactExports.useState(true);
  const 路径 = 页签.路径 ?? '';
  reactExports.useEffect(() => {
    let 活 = true;
    设忙(true);
    设错('');
    (async () => {
      try {
        await 载脚本('jszip.min.js', 'JSZip');
        const 印 = await 载脚本('docx-preview.min.js', 'docx');
        const r = await fetch(接口('/file?path=' + encodeURIComponent(路径)));
        if (!r || r.ok === false) throw new Error('取文件失败');
        const 缓 = await r.arrayBuffer();
        if (!活 || !盒.current) return;
        盒.current.innerHTML = '';
        if (typeof 印?.renderAsync !== 'function') throw new Error('docx 组件没载起来');
        await 印.renderAsync(缓, 盒.current, undefined, {
          className: 'docx',
          inWrapper: true,
          ignoreWidth: true,
          ignoreHeight: true
        });
      } catch (e) {
        if (活) 设错(String(e?.message ?? e));
      } finally {
        if (活) 设忙(false);
      }
    })();
    return () => {
      活 = false;
    };
  }, [路径]);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-docx",
    children: [忙 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-hint",
      children: "正在排版……"
    }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-err",
      children: ["Word 排不出来：", 错, "\u3000", /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
        路径: 路径
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-docx-box",
      ref: 盒
    })]
  });
}
function Xlsx看({
  页签
}) {
  const [表们, 设表们] = reactExports.useState(null);
  const [当前, 设当前] = reactExports.useState(0);
  const [错, 设错] = reactExports.useState('');
  const 路径 = 页签.路径 ?? '';
  reactExports.useEffect(() => {
    let 活 = true;
    设表们(null);
    设错('');
    设当前(0);
    (async () => {
      try {
        const 库 = await 载脚本('xlsx.full.min.js', 'XLSX');
        const r = await fetch(接口('/file?path=' + encodeURIComponent(路径)));
        if (!r || r.ok === false) throw new Error('取文件失败');
        const 缓 = await r.arrayBuffer();
        const 书 = 库.read(缓, {
          type: 'array'
        });
        const 名单 = Array.isArray(书?.SheetNames) ? 书.SheetNames : [];
        const 得 = 名单.map(名 => {
          const 全 = 库.utils.sheet_to_json(书.Sheets[名], {
            header: 1,
            defval: '',
            blankrows: false
          });
          const 行们 = (Array.isArray(全) ? 全 : []).slice(0, 300).map(行 => Array.isArray(行) ? 行.slice(0, 60) : [行]);
          return {
            名,
            行们,
            截了: Array.isArray(全) && 全.length > 300
          };
        });
        if (活) 设表们(得);
      } catch (e) {
        if (活) 设错(String(e?.message ?? e));
      }
    })();
    return () => {
      活 = false;
    };
  }, [路径]);
  if (错 !== '') return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-err",
    children: ["表格读不出来：", 错, "\u3000", /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
      路径: 路径
    })]
  });
  if (表们 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "wb-hint",
    children: "正在读表格……"
  });
  if (表们.length === 0) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "wb-hint",
    children: "这个表里没有工作表。"
  });
  const 当前表 = 表们[Math.min(当前, 表们.length - 1)];
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-sheet",
    children: [表们.length > 1 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-sheettabs",
      children: 表们.map((t, i) => /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: 'wb-sheetab' + (i === 当前 ? ' on' : ''),
        onClick: () => 设当前(i),
        children: t.名
      }, t.名))
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-sheet-scroll",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("table", {
        className: "wb-table",
        children: /*#__PURE__*/jsxRuntimeExports.jsx("tbody", {
          children: 当前表.行们.map((行, i) => /*#__PURE__*/jsxRuntimeExports.jsx("tr", {
            children: 行.map((格, j) => /*#__PURE__*/jsxRuntimeExports.jsx("td", {
              children: String(格 ?? '')
            }, j))
          }, i))
        })
      })
    }), 当前表.截了 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-hint",
      children: "只显示前 300 行。"
    })]
  });
}
const 渲染器 = /*#__PURE__*/reactExports.memo(function 渲染器({
  页签
}) {
  if (页签 === null || 页签 === undefined) return null;
  if (页签.状态 === '载入中') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "wb-hint",
    children: "正在打开……"
  });
  if (页签.状态 === '失败') return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-err",
    children: ["打不开：", 页签.错误 ?? '原因不明']
  });
  if (页签.类 === '浏览器') {
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-webph",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-webph-t",
        children: 页签.标题 || 页签.地址 || '浏览器'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-hint",
        children: "内嵌浏览器在 M2 接入；现在先在系统浏览器里看。"
      })]
    });
  }
  if (页签.类 === '审查') return /*#__PURE__*/jsxRuntimeExports.jsx(审查看, {
    页签: 页签
  });
  const 种 = 页签.种;
  const 路径 = 页签.路径 ?? '';
  const 文件址 = 接口('/file?path=' + encodeURIComponent(路径));
  if (种 === 'markdown') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "md",
    dangerouslySetInnerHTML: 渲染(页签.文本 ?? '')
  });
  if (种 === 'html' || 种 === 'svg') {
    return /*#__PURE__*/jsxRuntimeExports.jsx("iframe", {
      className: "pvframe",
      title: "预览",
      sandbox: "allow-scripts",
      srcDoc: 种 === 'svg' ? 包svg文档(页签.文本 ?? '') : 页签.文本 ?? ''
    });
  }
  if (种 === 'image') return /*#__PURE__*/jsxRuntimeExports.jsx("img", {
    className: "pvimg",
    src: 文件址,
    alt: 页签.标题 ?? '图'
  });
  if (种 === 'pdf') return /*#__PURE__*/jsxRuntimeExports.jsx(Pdf看, {
    页签: 页签
  });
  if (种 === 'docx') return /*#__PURE__*/jsxRuntimeExports.jsx(Docx看, {
    页签: 页签
  });
  if (种 === 'xlsx') return /*#__PURE__*/jsxRuntimeExports.jsx(Xlsx看, {
    页签: 页签
  });
  if (种 === 'pptx') {
    const 文 = String(页签.文本 ?? '');
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-pptx-wrap",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-note",
        children: 页签.提示 || '文字版（版式不还原）'
      }), 文 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("pre", {
          className: "pvpre wb-pptx",
          children: 文
        }), 页签.截了 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "wb-hint",
          children: "太长，只显示前 20 万字。"
        }) : null, /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
          路径: 路径,
          标签: "用系统程序打开原件（看版式）"
        })]
      }) : /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "wb-err",
        children: ["转不出文字：", 页签.转换错误 || '可能是只有图片的幻灯片', "\u3000", /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
          路径: 路径
        })]
      })]
    });
  }
  if (种 === 'audio') {
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-media",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-media-t",
        children: 页签.标题 || '音频'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("audio", {
        controls: true,
        preload: "metadata",
        src: 文件址
      })]
    });
  }
  if (种 === 'video') {
    return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-media",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("video", {
        controls: true,
        preload: "metadata",
        src: 文件址
      })
    });
  }
  if (种 === 'binary') {
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-bin",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-bin-t",
        children: 页签.标题 || '文件'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-hint",
        children: 页签.提示 || '这种文件不能直接看。'
      }), /*#__PURE__*/jsxRuntimeExports.jsx(打开按钮, {
        路径: 路径
      })]
    });
  }
  const 语言 = 按路径认语言(路径 || 页签.标题 || '');
  if (语言) return /*#__PURE__*/jsxRuntimeExports.jsx(高亮代码, {
    代码: 页签.文本 ?? '',
    语言: 语言
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
    className: "pvpre",
    children: 页签.文本 ?? ''
  });
});// 工作台页签模型（2026-12-25 · M0）
//
// 右侧原来的「预览面板」升级成工作台：一个地方多个页签，交付、文件、浏览器、审查都在这儿看。
// 这里只管页签的纯逻辑（开/关/切换/去重/上限/序列化），不碰 React、不碰 DOM，能直接进 node --test。
const 页签上限 = 8;
function 空态() {
  return {
    页签们: [],
    当前: null,
    序: 0
  };
}

/** 同一个东西的判重键：文件按路径，浏览器按地址，审查按路径 + 基准。 */
function 键(项) {
  const 类 = String(项?.类 ?? '文件');
  if (类 === '浏览器') return 类 + ':' + String(项?.地址 ?? '');
  if (类 === '审查') return 类 + ':' + String(项?.路径 ?? '') + ':' + String(项?.基准 ?? '');
  return 类 + ':' + String(项?.路径 ?? '');
}
function 规整(态) {
  const 旧 = 态 !== null && typeof 态 === 'object' ? 态 : {};
  const 页签们 = Array.isArray(旧.页签们) ? 旧.页签们 : [];
  const 当前 = 页签们.some(x => x?.id === 旧.当前) ? 旧.当前 : 页签们[0]?.id ?? null;
  return {
    页签们,
    当前,
    序: Number.isFinite(Number(旧.序)) ? Number(旧.序) : 页签们.length
  };
}

/** 开一个页签：已存在就聚焦并更新内容；超出上限按「最久没用」淘汰一个（不淘汰当前的）。 */
function 开页签(态, 项) {
  const 旧 = 规整(态);
  const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {};
  const 新键 = 键(来);
  const 已有 = 旧.页签们.find(x => 键(x) === 新键);
  if (已有 !== undefined) {
    const 用 = 旧.序 + 1;
    const 们 = 旧.页签们.map(x => x.id === 已有.id ? {
      ...已有,
      ...来,
      id: 已有.id,
      用
    } : x);
    return {
      页签们: 们,
      当前: 已有.id,
      序: 用
    };
  }
  const 用 = 旧.序 + 1;
  const id = 't' + 用;
  const 新 = {
    来源: '我',
    状态: '就绪',
    ...来,
    id,
    用
  };
  let 们 = [...旧.页签们, 新];
  if (们.length > 页签上限) {
    const 候选 = 们.filter(x => x.id !== id).sort((a, b) => (Number(a.用) || 0) - (Number(b.用) || 0));
    const 去 = 候选[0];
    if (去 !== undefined) 们 = 们.filter(x => x.id !== 去.id);
  }
  return {
    页签们: 们,
    当前: id,
    序: 用
  };
}

/** 长命开的页签（id 由壳给，方便壳那边的视图和界面页签对上）。不抢焦点时保留原来的当前页签（用户把当前页签锁住了）。 */
function 收长命页签(态, 项, 选项 = {}) {
  const 旧 = 规整(态);
  const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {};
  const 给id = typeof 来.id === 'string' && 来.id !== '' ? 来.id : '';
  if (给id === '') return 开页签(态, {
    来源: '长命',
    ...来
  });
  const 用 = 旧.序 + 1;
  const 已有 = 旧.页签们.find(x => x.id === 给id);
  const 不抢 = 选项?.不抢 === true;
  const 当前还在 = 旧.页签们.some(x => x.id === 旧.当前);
  if (已有 !== undefined) {
    const 们 = 旧.页签们.map(x => x.id === 给id ? {
      ...x,
      ...来,
      id: 给id,
      用
    } : x);
    return {
      页签们: 们,
      当前: 不抢 && 当前还在 ? 旧.当前 : 给id,
      序: 用
    };
  }
  const 新 = {
    来源: '长命',
    状态: '就绪',
    ...来,
    id: 给id,
    用
  };
  let 们 = [...旧.页签们, 新];
  if (们.length > 页签上限) {
    const 候选 = 们.filter(x => x.id !== 给id).sort((a, b) => (Number(a.用) || 0) - (Number(b.用) || 0));
    const 去 = 候选[0];
    if (去 !== undefined) 们 = 们.filter(x => x.id !== 去.id);
  }
  const 留旧 = 不抢 && 当前还在 && 们.some(x => x.id === 旧.当前);
  return {
    页签们: 们,
    当前: 留旧 ? 旧.当前 : 给id,
    序: 用
  };
}
function 切页签(态, id) {
  const 旧 = 规整(态);
  if (!旧.页签们.some(x => x.id === id)) return 旧;
  const 用 = 旧.序 + 1;
  return {
    页签们: 旧.页签们.map(x => x.id === id ? {
      ...x,
      用
    } : x),
    当前: id,
    序: 用
  };
}
function 关页签(态, id) {
  const 旧 = 规整(态);
  const 位 = 旧.页签们.findIndex(x => x.id === id);
  if (位 < 0) return 旧;
  const 剩 = 旧.页签们.filter(x => x.id !== id);
  let 当前 = 旧.当前;
  if (当前 === id || !剩.some(x => x.id === 当前)) {
    const 邻 = 剩[位] ?? 剩[位 - 1] ?? null;
    当前 = 邻 !== null && 邻 !== undefined ? 邻.id : null;
  }
  return {
    页签们: 剩,
    当前,
    序: 旧.序
  };
}
function 更新页签(态, id, 补丁) {
  const 旧 = 规整(态);
  if (!旧.页签们.some(x => x.id === id)) return 旧;
  return {
    ...旧,
    页签们: 旧.页签们.map(x => x.id === id ? {
      ...x,
      ...(补丁 ?? {})
    } : x)
  };
}

/** 存进 localStorage 的只有骨架：正文/大文本/种不落盘，恢复时再按路径拉。 */
const 留的字段 = ['id', '类', '标题', '路径', '地址', '来源', '锁', '基准', '旧路径', '新路径', '用'];
function 存页签(态) {
  const 旧 = 规整(态);
  const 页签们 = 旧.页签们.map(x => {
    const 只 = {};
    for (const k of 留的字段) if (x?.[k] !== undefined) 只[k] = x[k];
    return 只;
  });
  return JSON.stringify({
    v: 1,
    当前: 旧.当前,
    序: 旧.序,
    页签们
  });
}
function 读页签(串) {
  try {
    if (typeof 串 !== 'string' || 串.trim() === '') return null;
    const 物 = JSON.parse(串);
    if (物 === null || typeof 物 !== 'object' || !Array.isArray(物.页签们)) return null;
    const 页签们 = 物.页签们.filter(x => x !== null && typeof x === 'object' && typeof x.id === 'string' && typeof x.类 === 'string').slice(-页签上限).map(x => ({
      ...x
    }));
    if (页签们.length === 0) return null;
    const 当前 = 页签们.some(x => x.id === 物.当前) ? 物.当前 : 页签们[页签们.length - 1].id;
    return {
      页签们,
      当前,
      序: Number.isFinite(Number(物.序)) ? Number(物.序) : 页签们.length
    };
  } catch {
    return null;
  }
}

/** 这个页签是什么类型（给头里的徽标用）。 */
function 种文(页签) {
  if (页签 === null || typeof 页签 !== 'object') return '';
  const 类 = String(页签.类 ?? '');
  if (类 === '浏览器') return '浏览器';
  if (类 === '审查') return '审查';
  const 种 = String(页签.种 ?? '');
  const 名表 = {
    markdown: 'Markdown',
    html: 'HTML',
    svg: 'SVG',
    image: '图片',
    json: 'JSON',
    text: '文本',
    pdf: 'PDF',
    docx: 'Word',
    xlsx: '表格',
    pptx: '幻灯片',
    audio: '音频',
    video: '视频',
    binary: '文件'
  };
  if (名表[种] !== undefined) return 名表[种];
  return 类 === '交付' ? '交付' : '文件';
}// 浏览器页签（2026-12-25 · M2）：地址栏 + 前进后退刷新 + 占位框上报给壳。
// 默认「只给我看」：长命能操作页签的接管开关在 M3 接；没有桌面壳就降级成系统浏览器打开。
function 系统打开(址) {
  const 原 = String(址 ?? '').trim();
  if (原 === '') return;
  const 完整 = /^[a-z][a-z0-9+.-]*:/i.test(原) ? 原 : /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(原) ? 'http://' + 原 : 'https://' + 原;
  try {
    window.open(完整, '_blank', 'noopener');
  } catch {/* 弹窗被拦就算了 */}
}
function 浏览器页签({
  页签,
  遮挡 = false,
  设态
}) {
  const id = 页签?.id ?? '';
  const 桥 = typeof window !== 'undefined' ? window.壳?.浏览器 : undefined;
  const 框 = reactExports.useRef(null);
  const 初址 = reactExports.useRef(页签?.地址 || 'about:blank');
  const 初可 = reactExports.useRef(页签?.可操作 === true);
  const 可操作 = 页签?.可操作 === true;
  const 操作中 = 页签?.操作中 === true;
  const 锁着 = 页签?.锁 === true;
  const [地址栏, 设地址栏] = reactExports.useState(页签?.地址 && 页签.地址 !== 'about:blank' ? 页签.地址 : '');
  const [可后退, 设可后退] = reactExports.useState(false);
  const [可前进, 设可前进] = reactExports.useState(false);
  const [载入, 设载入] = reactExports.useState(false);
  const [提错, 设提错] = reactExports.useState('');
  const [下载条, 设下载条] = reactExports.useState('');
  const 更新 = reactExports.useCallback(补丁 => {
    try {
      设态?.(旧 => 更新页签(旧, id, 补丁));
    } catch {/* 界面卸载后就算了 */}
  }, [设态, id]);
  reactExports.useEffect(() => {
    if (!桥 || !id) return undefined;
    let 活 = true;
    const 报框 = () => {
      const el = 框.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      try {
        Promise.resolve(桥.设框(id, {
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height
        })).catch(() => {});
      } catch {/* 壳不在就算了 */}
    };
    (async () => {
      try {
        const r = await 桥.开(id, 初址.current, 初可.current);
        if (!活) return;
        if (r && r.ok === false) {
          更新({
            状态: '失败',
            错误: r.错误 || '打不开'
          });
          return;
        }
        报框();
        await 桥.设可见(id, !遮挡);
      } catch (e) {
        if (活) 更新({
          状态: '失败',
          错误: String(e?.message ?? e)
        });
      }
    })();
    const 察 = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(报框) : null;
    if (框.current && 察) 察.observe(框.current);
    window.addEventListener('resize', 报框);
    let 止听 = null;
    try {
      止听 = 桥.监听(事 => {
        if (!活 || !事 || 事.id !== id) return;
        if (事.类型 === '载入中') {
          设载入(true);
          更新({
            状态: '载入中',
            错误: ''
          });
        } else if (事.类型 === '就绪') {
          设载入(false);
          更新({
            状态: '就绪'
          });
        } else if (事.类型 === '失败') {
          设载入(false);
          设提错(事.错误 || '打不开');
          更新({
            状态: '失败',
            错误: 事.错误 || '打不开'
          });
        } else if (事.类型 === '导航') {
          设可后退(!!事.可后退);
          设可前进(!!事.可前进);
          const 址 = 事.地址 && 事.地址 !== 'about:blank' ? 事.地址 : '';
          if (址 !== '') {
            设地址栏(址);
            设提错('');
          }
          if (事.标题) 更新({
            标题: 事.标题,
            地址: 事.地址 || 页签?.地址 || 'about:blank'
          });else if (事.地址) 更新({
            地址: 事.地址
          });
        } else if (事.类型 === '被拒权限') 设提错('这个网页要「' + (事.权限 || '权限') + '」，没给。');else if (事.类型 === '下载中') 设下载条('正在下载：' + (事.名 || '文件'));else if (事.类型 === '下载') 设下载条((事.状态 === 'completed' ? '已下载到 工作篮/下载：' : '下载失败：') + (事.名 || '文件'));
      });
    } catch {/* 监听挂了就靠 DOM 状态 */}
    return () => {
      活 = false;
      if (typeof 止听 === 'function') 止听();
      if (察) 察.disconnect();
      window.removeEventListener('resize', 报框);
      try {
        Promise.resolve(桥.设可见(id, false)).catch(() => {});
      } catch {/* 忽略 */}
    };
  }, [桥, id]); // 只跟着页签 id 走；地址变化不让视图重建

  // 抽屉/弹层盖在工作台上时把原生视图藏起来（原生视图永远盖在 DOM 上面）
  reactExports.useEffect(() => {
    if (!桥 || !id) return;
    try {
      Promise.resolve(桥.设可见(id, !遮挡)).catch(() => {});
    } catch {/* 忽略 */}
  }, [桥, id, 遮挡]);
  const 走 = async (动作, 址) => {
    if (!桥) return;
    try {
      const r = await 桥.导航(id, 动作, 址);
      if (r && r.ok === false) 设提错(r.错误 || '走不了');
    } catch (e) {
      设提错(String(e?.message ?? e));
    }
  };
  const 回车提交 = e => {
    e?.preventDefault?.();
    const 址 = 地址栏.trim();
    if (址 === '') return;
    void 走('go', 址);
  };
  // 接管开关（M3）：默认「只给我看」；点「让长命操作」才放开，点「我来」收回
  const 设可 = async 开 => {
    if (!桥 || typeof 桥.设可操作 !== 'function') return;
    try {
      const r = await 桥.设可操作(id, 开);
      if (r && r.ok === false) 设提错(r.错误 || '改不了权限');
    } catch (e) {
      设提错(String(e?.message ?? e));
    }
  };
  const 切锁 = () => 更新({
    锁: !锁着
  });
  if (!桥) {
    return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-web",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("form", {
        className: "wb-webbar",
        onSubmit: e => {
          e.preventDefault();
          系统打开(地址栏);
        },
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "wb-addr",
          value: 地址栏,
          placeholder: "输入网址，比如 example.com",
          onChange: e => 设地址栏(e.target.value),
          spellCheck: false
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "submit",
          className: "wb-webbtn wb-webbtn-t",
          children: "用系统浏览器打开"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "wb-webview wb-webph",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "wb-webph-t",
          children: "内嵌浏览器要在桌面壳里用"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "wb-hint",
          children: "纯网页版先在系统浏览器里看；桌面壳里能停在右侧工作台。"
        })]
      })]
    });
  }
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-web",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("form", {
      className: "wb-webbar",
      onSubmit: 回车提交,
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-webbtn",
        onClick: () => 走('back'),
        disabled: !可后退,
        title: "后退",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(ArrowLeft, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-webbtn",
        onClick: () => 走('forward'),
        disabled: !可前进,
        title: "前进",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(ArrowRight, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-webbtn",
        onClick: () => 走(载入 ? 'stop' : 'reload'),
        title: 载入 ? '停止' : '刷新',
        children: /*#__PURE__*/jsxRuntimeExports.jsx(RotateCw, {
          size: 14
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
        className: "wb-addr",
        value: 地址栏,
        placeholder: "输入网址，比如 example.com",
        onChange: e => 设地址栏(e.target.value),
        spellCheck: false,
        "aria-label": "网址"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: 'wb-perm' + (可操作 ? ' on' : ''),
        children: [可操作 ? /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "wb-perm-t",
            children: 操作中 ? '长命操作中' : '长命可操作'
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            type: "button",
            className: "wb-perm-btn",
            onClick: () => {
              void 设可(false);
            },
            title: "收回权限，我来接管这一页",
            children: "我来"
          })]
        }) : /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "wb-perm-btn",
          onClick: () => {
            void 设可(true);
          },
          title: "默认只给我看；点一下放开，长命可以读、点、输入这一页",
          children: "让长命操作"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: 'wb-lockbtn' + (锁着 ? ' on' : ''),
          onClick: 切锁,
          title: 锁着 ? '解锁：长命操作别的页签时可以切走画面' : '锁住：长命操作别的页签时不抢走当前画面',
          "aria-label": 锁着 ? '解锁当前页签' : '锁住当前页签',
          children: 锁着 ? /*#__PURE__*/jsxRuntimeExports.jsx(Lock, {
            size: 13
          }) : /*#__PURE__*/jsxRuntimeExports.jsx(LockOpen, {
            size: 13
          })
        })]
      })]
    }), (提错 !== '' || 下载条 !== '') && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: 'wb-webnote' + (提错 !== '' ? ' wb-webnote-err' : ''),
      children: [提错 !== '' ? 提错 : 下载条, 提错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("a", {
        className: "wb-weblink",
        href: "#",
        onClick: e => {
          e.preventDefault();
          系统打开(地址栏);
        },
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(ExternalLink, {
          size: 12
        }), " 用系统浏览器打开"]
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-webview",
      ref: 框
    })]
  });
}// 右侧工作台（2026-12-25 · M0）：页签栏 + 头 + 渲染区 + 状态条 + 浏览抽屉。
// 旧「预览面板」的升级：点开就是渲染好的内容（本轮交付优先），文件树收进「浏览」抽屉。
function 浏览抽屉({
  开预览,
  关
}) {
  const [目录, 设目录] = reactExports.useState(null);
  const [搜, 设搜] = reactExports.useState('');
  const 列 = reactExports.useCallback(async 路径 => {
    try {
      const r = await fetch(接口('/list') + (路径 ? '?path=' + encodeURIComponent(路径) : ''));
      const d = await r.json();
      if (d && d.ok) 设目录(d);
    } catch (e) {
      静默(e, '工作台');
    }
  }, []);
  reactExports.useEffect(() => {
    列('');
  }, [列]);
  const 过滤后 = (目录?.项们 ?? []).filter(x => 搜 === '' || String(x.名).toLowerCase().includes(搜.toLowerCase()));
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "wb-browse",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-browse-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(FolderOpen, {
        size: 15
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: "浏览文件"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-btn",
        onClick: 关,
        title: "收起浏览",
        children: "收起"
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "filelist",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "flsearch",
        children: /*#__PURE__*/jsxRuntimeExports.jsx("input", {
          value: 搜,
          placeholder: "搜文件……",
          onChange: e => 设搜(e.target.value)
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "flbar",
        children: [目录?.上 ? /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "wb-btn",
          onClick: () => 列(目录.上),
          children: "上一级"
        }) : null, /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "flpath",
          title: 目录?.路径 ?? '',
          children: 目录?.路径 ?? ''
        })]
      }), 目录 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-hint",
        children: "正在读……"
      }) : 过滤后.map(x => /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        type: "button",
        className: "flitem",
        onClick: () => {
          if (x.目录) {
            void 列(目录.路径 + '\\' + x.名);
            return;
          }
          void 开预览(目录.路径 + '\\' + x.名, '我');
          关();
        },
        children: [x.目录 ? /*#__PURE__*/jsxRuntimeExports.jsx(FolderOpen, {
          size: 15
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(FileText, {
          size: 15
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "flname",
          children: x.名
        })]
      }, x.名))]
    })]
  });
}
function 工作台({
  态,
  设态,
  宽,
  设宽,
  开预览,
  开审查,
  交付们 = [],
  关
}) {
  const 页签们 = Array.isArray(态?.页签们) ? 态.页签们 : [];
  const 当前 = 页签们.find(x => x.id === 态?.当前) ?? null;
  const 索引 = 当前 === null ? -1 : 页签们.findIndex(x => x.id === 当前.id);
  const [抽屉开, 设抽屉开] = reactExports.useState(false);
  const [专注, 设专注] = reactExports.useState(false);
  const 切 = id => 设态(旧 => 切页签(旧, id));
  const 开网页 = () => 设态(旧 => 开页签(旧, {
    类: '浏览器',
    标题: '新网页',
    地址: 'about:blank',
    来源: '我',
    状态: '就绪'
  }));
  const 关一个 = (e, id) => {
    e?.stopPropagation?.();
    const 要关 = 页签们.find(x => x.id === id);
    设态(旧 => 关页签(旧, id));
    if (要关?.类 === '浏览器') {
      try {
        window.壳?.浏览器?.关?.(id)?.catch?.(() => {});
      } catch (err) {
        静默(err, '工作台');
      }
    }
    if (页签们.length <= 1) 设抽屉开(false);
  };
  const 关工作台 = () => {
    设抽屉开(false);
    设专注(false);
    关?.();
  };
  const 开始拖 = e => {
    e.preventDefault();
    const 起X = e.clientX;
    const 起宽 = 宽;
    const 动 = ev => {
      const 右限 = Math.max(380, Math.min(1200, window.innerWidth - 240));
      const 新 = Math.max(380, Math.min(右限, 起宽 - (ev.clientX - 起X)));
      设宽(新);
    };
    const 停 = () => {
      window.removeEventListener('pointermove', 动);
      window.removeEventListener('pointerup', 停);
    };
    window.addEventListener('pointermove', 动);
    window.addEventListener('pointerup', 停);
  };

  // Esc 退出专注
  reactExports.useEffect(() => {
    if (!专注) return undefined;
    const 按 = e => {
      if (e.key === 'Escape') 设专注(false);
    };
    window.addEventListener('keydown', 按);
    return () => window.removeEventListener('keydown', 按);
  }, [专注]);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("aside", {
    className: 'wb' + (专注 ? ' wb-focus' : ''),
    style: {
      width: 专注 ? '100vw' : 宽
    },
    "aria-label": "工作台",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "wb-drag",
      onPointerDown: 开始拖,
      title: "拖我改宽度"
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-tabs",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "wb-tablist",
        children: 页签们.map(t => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: 'wb-tab' + (t.id === 态?.当前 ? ' on' : ''),
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("button", {
            type: "button",
            className: "wb-tab-main",
            onClick: () => 切(t.id),
            title: t.路径 ?? t.地址 ?? t.标题 ?? '',
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "wb-tab-name",
              children: t.标题 || t.地址 || '未命名'
            }), t.操作中 === true ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "wb-tab-src",
              children: "长命操作中"
            }) : t.来源 === '长命' && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "wb-tab-src",
              children: "长命"
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            type: "button",
            className: "wb-tab-x",
            onClick: e => 关一个(e, t.id),
            title: "关这个页签",
            children: "×"
          })]
        }, t.id))
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-btn wb-newweb",
        onClick: 开网页,
        title: "新建网页页签（内嵌浏览器）",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(Globe, {
          size: 15
        })
      }), typeof 开审查 === 'function' && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-btn wb-revdiff",
        onClick: () => 开审查('', {
          基准: 'HEAD'
        }),
        title: "看全部未提交改动（审查页签）",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(FileDiff, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-btn wb-browse-toggle",
        onClick: () => 设抽屉开(v => !v),
        title: "浏览文件",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(FolderOpen, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: 'wb-btn' + (专注 ? ' on' : ''),
        onClick: () => 设专注(v => !v),
        title: 专注 ? '退出专注' : '专注（铺满整窗）',
        children: 专注 ? /*#__PURE__*/jsxRuntimeExports.jsx(Minimize2, {
          size: 15
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(Maximize2, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "wb-btn",
        onClick: 关工作台,
        title: "关闭工作台（页签留着，下次点「文件」回来）",
        children: /*#__PURE__*/jsxRuntimeExports.jsx(X, {
          size: 16
        })
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "wb-kind",
        children: 当前 === null ? '工作台' : 种文(当前)
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "wb-title",
        children: 当前 === null ? '本轮产物' : 当前.标题 || 当前.地址 || '未命名'
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "wb-path",
        title: 当前?.路径 ?? 当前?.地址 ?? '',
        children: 当前?.路径 ?? 当前?.地址 ?? ''
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: 'wb-body' + (当前?.类 === '浏览器' ? ' wb-body-web' : ''),
      children: [当前 === null ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "wb-land",
        children: [交付们.length > 0 ? /*#__PURE__*/jsxRuntimeExports.jsx(交付物区, {
          件们: 交付们,
          开预览: 开预览
        }) : /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "wb-empty",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "wb-empty-t",
            children: "还没有打开的东西"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "wb-empty-d",
            children: "点上面那个文件夹图标挑一份文件；对话里的交付物点一下，也会开到这里。"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "wb-browsebtn",
          onClick: () => 设抽屉开(true),
          children: "浏览文件"
        })]
      }) : 当前.类 === '浏览器' ? /*#__PURE__*/jsxRuntimeExports.jsx(浏览器页签, {
        页签: 当前,
        遮挡: 抽屉开,
        设态: 设态
      }, 当前.id) : /*#__PURE__*/jsxRuntimeExports.jsx(渲染器, {
        页签: 当前
      }, 当前.id), 抽屉开 && /*#__PURE__*/jsxRuntimeExports.jsx(浏览抽屉, {
        开预览: 开预览,
        关: () => 设抽屉开(false)
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "wb-status",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: 当前 === null ? '还没开页签' : '页签 ' + (索引 + 1) + ' / ' + 页签们.length
      }), 当前?.字节 !== undefined && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        children: [Math.max(0, Math.round(Number(当前.字节) / 1024)), " KB"]
      }), 当前 !== null && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        children: ["来源：", 当前.来源 === '长命' ? '长命' : '我']
      }), 当前 !== null && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: 当前.状态 === '失败' ? '失败' : 当前.状态 === '载入中' ? '载入中' : '就绪'
      })]
    })]
  });
}// 语音门面（2026-12-03 插件化后）
//
// 壳不再直接 import 语音模块，只问「有没有插件注册了『念』这个服务」。
// 没有（插件没装、装挂了）就什么都不做——对话照常，最多没声音。

const 空 = {
  切句: 文 => ({
    整句们: [],
    剩下: String(文 ?? '')
  }),
  排队念: () => {},
  停播放: () => {},
  设报语音错: () => {},
  探针: () => ''
};
function 拿() {
  try {
    return 取服务('念') ?? null;
  } catch {
    return null;
  }
}
function 切句(文) {
  const 服 = 拿();
  if (服 === null) return 空.切句(文);
  try {
    return 服.切句(文);
  } catch (e) {
    报$1('切句', e);
    return 空.切句(文);
  }
}
function 排队念(句) {
  const 服 = 拿();
  if (服 === null) return;
  try {
    服.排队念(句);
  } catch (e) {
    报$1('念', e);
  }
}
function 停播放() {
  const 服 = 拿();
  if (服 === null) return;
  try {
    服.停播放();
  } catch (e) {
    静默(e, '语音门面');
  }
}
function 设报语音错(f) {
  const 服 = 拿();
  if (服 === null) return;
  try {
    服.设报语音错(f);
  } catch (e) {
    静默(e, '语音门面');
  }
}
let 报过 = '';
function 报$1(名, e) {
  const 话 = 名 + '：' + (e?.message ?? e);
  if (报过 === 话) return;
  报过 = 话;
  try {
    console.log('[语音] ' + 话);
  } catch (e) {
    静默(e, '语音门面');
  }
}// 流装配器（2026-12-03，照 DSH 的 assembler 思路重做）
//
// 只干一件事：把 SSE 的增量，装配成「一条消息的块数组」。
// 块就是界面要画的东西，顺序由下标保证，不靠到达时间。
//
// 块形状：
//   { kind: 'text',      text: '...' }
//   { kind: 'reason',    text: '...' }
//   { kind: 'tool',      callId, name, args, result, failed, state }
//
// 这个文件是纯数据，不引 React、不碰 DOM，能单独跑测试。

function 建装配器() {
  let 块们 = [];
  let 当前工具 = null;
  const 取或建尾 = kind => {
    const 真类 = kind === 'reason' ? 'think' : kind;
    const 尾 = 块们[块们.length - 1];
    if (尾 && 尾.kind === 真类) return 尾;
    const 新块 = kind === 'tool' ? {
      kind: 'tool',
      callId: '',
      name: '',
      args: '',
      result: '',
      failed: false,
      state: '跑着'
    } : {
      kind: kind === 'reason' ? 'think' : kind,
      text: ''
    };
    块们.push(新块);
    return 新块;
  };

  /**
   * 新起一个工具块（2026-12-24）。
   * 为什么不再走 取或建尾('tool')：那个函数见尾块是 tool 就直接复用，
   * 于是连着两个工具调用（并发，或者中间没有正文）会合成一张卡——
   * 第二个调用的名字和参数把第一个覆盖掉，第一个的结果也被第二个顶掉。
   * 实测：串行两个工具 → 只剩 1 个块，A 的参数和结果全丢。
   */
  const 新工具块 = callId => {
    const 新块 = {
      kind: 'tool',
      callId: String(callId ?? ''),
      name: '',
      args: '',
      result: '',
      failed: false,
      state: '跑着'
    };
    块们.push(新块);
    return 新块;
  };

  /**
   * 按 callId 找那张工具卡（2026-12-24）。
   * 并发下结果回来的顺序和调用顺序不一样，靠「当前工具」一个游标会配错；
   * 有 callId 就只认 callId——找不到就当没见过（返回 null，让调用方新起一块），
   * 绝不能退回去劫持别的卡：批间叫停那批工具从没发过「开始」，它们的
   * 「结果」要是落到游标上，就会把「用户叫停」记到正在跑的那张卡头上。
   * 没给 id（老事件：主脑写摘要、验链路脚本）才退到游标，再退到最后一个还在跑的。
   */
  const 找工具 = id => {
    const 号 = String(id ?? '');
    if (号 !== '') {
      for (let i = 块们.length - 1; i >= 0; i -= 1) {
        if (块们[i].kind === 'tool' && 块们[i].callId === 号) return 块们[i];
      }
      return null;
    }
    if (当前工具 !== null) return 当前工具;
    for (let i = 块们.length - 1; i >= 0; i -= 1) {
      if (块们[i].kind === 'tool' && 块们[i].state === '跑着') return 块们[i];
    }
    return null;
  };
  return {
    /** 正文增量 */
    正文(增量) {
      if (!增量) return;
      取或建尾('text').text += String(增量);
    },
    /** 思考增量 */
    思考(增量) {
      if (!增量) return;
      取或建尾('think').text += String(增量);
    },
    /** 开始一个工具调用（界面上就是一张卡）。每次调用都新起一块，不复用尾块。 */
    开始工具(名, 参, callId) {
      当前工具 = 新工具块(callId);
      当前工具.name = String(名 ?? '');
      当前工具.args = String(参 ?? '');
      当前工具.state = '跑着';
      当前工具.failed = false;
    },
    /** 长命令的实时进展（2026-12-22）：更新 callId 对上的那张卡，不另起一张。 */
    工具进度(事件) {
      当前工具 = 找工具(事件?.id) ?? 新工具块(事件?.id);
      // 进度先到、开始没到（或者压根没开始）时，这张卡得自己把名字补上
      if (当前工具.name === '') 当前工具.name = String(事件?.名 ?? '');
      当前工具.进展 = {
        秒: Number(事件?.秒 ?? 0),
        参: String(事件?.参 ?? ''),
        状态: String(事件?.状态 ?? ''),
        出: String(事件?.出 ?? '')
      };
    },
    /** 工具出结果 */
    工具结果(出, 失败 = false, callId, 名, 图们 = []) {
      当前工具 = 找工具(callId) ?? 新工具块(callId);
      // 没发过「开始」的工具（批间叫停那批）：新起的卡自己把名字补上，别留一张空名卡
      if (当前工具.name === '') 当前工具.name = String(名 ?? '');
      当前工具.result = String(出 ?? '');
      当前工具.failed = 失败 === true;
      当前工具.state = '完成';
      // 工具回图（2026-12-24）：截图跟着结果挂在这张卡上
      当前工具.图们 = Array.isArray(图们) ? 图们.filter(g => g && typeof g.path === 'string').map(g => ({
        path: String(g.path),
        mimeType: String(g.mimeType ?? '')
      })) : [];
      当前工具 = null;
    },
    /** 一轮结束：把没回来的工具标成中断，别留悬空 */
    收尾() {
      for (const 块 of 块们) {
        if (块.kind === 'tool' && 块.state === '跑着') {
          块.state = '中断';
          块.result = 块.result || '（这一轮被中断，工具没有返回结果）';
        }
      }
      当前工具 = null;
    },
    快照() {
      return 块们;
    },
    清空() {
      块们 = [];
      当前工具 = null;
    }
  };
}// 消息块的重排（2026-12-13）
//
// 一轮里，消息的 parts 由两类东西组成：
//   · 流里来的（text / think / tool）——每收一次流就整体换一份新的；
//   · 别处塞进来的（approval 审批卡、note 提示、heartbeat 心跳标记）——各有各的位置。
//
// 以前重排的时候，把「别处塞进来的」全推到末尾。结果：审批卡插在工具卡下面，
// 长命接着说话、再收一次流，那张卡就被挤到消息最末尾——
// 用户看着像「卡飘走了、还多了一张」（2026-12-13 用户重启后实测）。
//
// 现在只换该换的：流里来的三类按顺序就地替换，别处的留在原来的位置。

/** 这三类是流里来的，每次收流整体换新的。 */
const 流块类 = new Set(['text', 'think', 'tool']);

/**
 * 用新的流块替换旧的位置，其余块原样不动。
 * @param {Array<object>} 旧的 现在的 parts
 * @param {Array<object>} 块们 这一次的流块快照（累积的）
 * @returns {Array<object>} 新的 parts
 */
function 换流块(旧的, 块们) {
  const 旧们 = Array.isArray(旧的) ? 旧的 : [];
  const 新们 = Array.isArray(块们) ? 块们 : [];
  let i = 0;
  const 出 = 旧们.map(x => {
    if (!流块类.has(x?.type)) return x;
    return 新们[i++] ?? x;
  });
  // 新块比旧的多（这一段刚出来的）→ 接在后面
  if (i < 新们.length) 出.push(...新们.slice(i));
  return 出;
}// 派活过程（2026-12-24）：子代理在干什么，按「主脑那次工具调用的编号」归组。
//
// 为什么要有：派活之后是黑箱——子代理调了什么工具、走到第几步，全在子根里，
// 前端只有一张静态委派卡。后端早就在推 kind:'agent' 和子代理内部的事件了，
// 前端以前收到就丢（发送.js 里没有分支）。
//
// 为什么放仓里、不挂在 part 上：流块每次收流都整体换一份新的（消息块.js），
// 挂在 part 上的东西下一帧就没了。仓按调用编号存，渲染时再取。
//
// 纯数据、不引 React，能直接进 node --test。

/** 编号 → { 状态, 任务, 结果, 错误, 步们, 工具们 } */
const 仓 = new Map();
const 最多留 = 200;
const 工具上限 = 60;
const 工具事件 = new Set(['tool', 'tool结果', 'tool进度']);
function 条(id) {
  const 号 = String(id ?? '');
  if (号 === '') return null;
  let t = 仓.get(号);
  if (t === undefined) {
    t = {
      状态: '',
      任务: '',
      结果: '',
      错误: '',
      步们: [],
      工具们: []
    };
    仓.set(号, t);
    // 别让它无限长：满了就把最老的踢掉（Map 保序）
    if (仓.size > 最多留) 仓.delete(仓.keys().next().value);
  }
  return t;
}

/** 派活生命周期（后端 kind:'agent'）：开始 / 收工 / 出错。 */
function 记派活(id, 事件) {
  const t = 条(id);
  if (t === null) return null;
  t.状态 = String(事件?.状态 ?? '');
  if (typeof 事件?.任务 === 'string' && 事件.任务 !== '') t.任务 = 事件.任务;
  if (typeof 事件?.结果 === 'string') t.结果 = 事件.结果;
  if (typeof 事件?.错误 === 'string') t.错误 = 事件.错误;
  return t;
}

/**
 * 子代理内部的事件（带 源 字段）：工具 / 工具结果 / 工具进度 / 目标步。
 * 别的（正文、思考）一律不收——正文留在子代理那里只回摘要，是子代理的设计本意。
 */
function 记子事件(id, 事件) {
  const t = 条(id);
  if (t === null) return null;
  const kind = String(事件?.kind ?? '');
  if (kind === '目标步') {
    const 阶段 = String(事件?.阶段 ?? '');
    if (阶段 === '计划') {
      t.步们 = (Array.isArray(事件?.步骤们) ? 事件.步骤们 : []).map((s, i) => ({
        序: i + 1,
        步: String(s ?? ''),
        状态: '',
        摘要: ''
      }));
      return t;
    }
    const 序 = Number(事件?.序 ?? 0);
    let 行 = t.步们.find(x => x.序 === 序);
    if (!行) {
      行 = {
        序,
        步: String(事件?.步 ?? ''),
        状态: '',
        摘要: ''
      };
      t.步们.push(行);
      t.步们.sort((a, b) => a.序 - b.序);
    }
    if (阶段 === '开始') 行.状态 = '跑着';
    if (阶段 === '完成') {
      行.状态 = '完成';
      行.摘要 = String(事件?.摘要 ?? '');
    }
    // 没做成（2026-12-24）：这一步的验收员否决了。不能跟「完成」画成一个样——
    // 卡上打勾而实际没成，比不显示更糟。
    if (阶段 === '没做成') {
      行.状态 = '没做成';
      行.摘要 = String(事件?.摘要 ?? '');
    }
    return t;
  }
  if (!工具事件.has(kind)) return t;

  // 子代理自己的调用编号在 子id 里：父循环的进度包装会把 id 覆盖成父的那一个
  const 子id = String(事件?.子id ?? '');
  const 名 = String(事件?.名 ?? '');
  let 行 = 子id === '' ? null : t.工具们.find(x => x.id === 子id);
  if (!行) {
    行 = {
      id: 子id,
      名,
      参: '',
      态: '跑着',
      失败: false
    };
    t.工具们.push(行);
    if (t.工具们.length > 工具上限) t.工具们.shift();
  }
  if (kind === 'tool') {
    if (名 !== '') 行.名 = 名;
    行.参 = String(事件?.参 ?? '');
    行.态 = '跑着';
  } else if (kind === 'tool结果') {
    行.态 = '完成';
    行.失败 = 事件?.失败 === true;
  } else if (kind === 'tool进度') {
    行.态 = '跑着';
  }
  return t;
}

/** 读某个派活的过程；没有回 null。 */
function 读过程(id) {
  const 号 = String(id ?? '');
  return 号 === '' ? null : 仓.get(号) ?? null;
}// 发送（2026-12-01 从 App.jsx 抽出来）：一轮对话的全部流程。
// 它只管「把话发出去、把流接回来、把条子改对」；壳给它状态，它给壳结果。

/** 这一轮念到第几个字了（边写边念用）。只在这条流程里用。 */
let 念到哪个字 = 0;

/**
 * 这一轮请求的中断器（2026-12-11）。
 * 以前界面根本没有 abort，点停止只发一个 /stop，前端要等流自己收尾，
 * 页面一直转圈。现在按住这个能当场把连接断掉。
 */
let 本轮控 = null;

/** 叫停：当场断掉这一轮的网络请求（服务端那边由 /stop 负责松手）。 */
function 中断本轮() {
  try {
    本轮控?.abort();
  } catch {
    // 已经断了就算了
  }
}
function use发送({
  改末条,
  滚到底,
  设用量,
  设框,
  设提醒,
  设压缩态,
  条们,
  设条们,
  忙,
  设忙,
  输入,
  设输入,
  图片们,
  设图片们,
  文件们,
  设文件们,
  通知状态,
  刷新,
  自动念,
  排队念,
  切句,
  干活档,
  目标档,
  设检查点询问
}) {
  const 发 = reactExports.useCallback(async 覆盖文 => {
    const 文 = String(覆盖文 ?? 输入 ?? '').trim();
    const 有附件 = 图片们.length > 0 || 文件们.length > 0;
    if (文 === '' && !有附件 || 忙) return;
    // 先把图留住：气泡要立刻带上它，不然要等这一轮结束、刷新历史才看得到（2026-12-02）
    const 图们 = [...图片们];
    设输入('');
    设图片们([]);
    设文件们([]);
    设忙(true);
    // 状态只在真的变了才往上通知（2026-12-02）：以前每来一个字都调一次，
    // 上层 state 一变就整页重渲染，流式的时候卡就卡在这儿。
    let 上次状态 = '';
    const 报状态 = 新 => {
      const v = String(新 ?? '');
      if (v === 上次状态) return;
      上次状态 = v;
      通知状态(v);
    };
    报状态('在想');
    const 我条 = {
      id: 'u' + Date.now(),
      role: 'me',
      时间: Date.now(),
      parts: [...(文 === '' ? [] : [{
        type: 'text',
        text: 文
      }]), ...图们.map(x => ({
        type: 'image',
        path: x.路径
      }))],
      流式: false
    };
    const 它条 = {
      id: 'a' + Date.now(),
      role: 'you',
      parts: [],
      流式: true,
      时间: Date.now()
    };
    const 它id = 它条.id;
    设条们(旧 => [...旧, 我条, 它条]);
    try {
      滚到底(true);
    } catch (e) {
      静默(e, '发送');
    }

    // 输入里写到的路径也当附件带上（2026-12-02）：不用再单独拖一次
    const 输入里的路径 = String(文).match(/[A-Za-z]:\\[^\s"'<>|]+/g) ?? [];
    let 推过 = 0;
    // 正文攒在流缓冲里（React 外面），只在「落点」收一次（2026-12-02）：
    // 每 140 毫秒刷 state 会让整列跟着 diff，社区的做法都是缓冲区 + rAF。
    流.清空();
    // 2026-12-03 照 DSH 分工：
    // 流式期间「正文」只活在缓冲里、由尾巴组件用 React 元素逐字画（不换 innerHTML，不闪）；
    // 消息体（parts）只在最后落一次，避免同一段字出现两遍。
    // 收流（2026-12-03）：装配器说现在有哪些块，消息体照着换一份。
    // 块形状和界面一致；顺序由装配器保证，同一段字只画一次。
    // 2026-12-11 修（复审 P0-1）：只换「从流里来的」三类块——正文、思考、工具。
    // 其余块（note 提示、approval 审批卡、heartbeat 心跳标记）是别处塞进来的，
    // 这里整份替换会把它们抹掉：出错提示闪一下就没、审批卡还没点就自己消失。
    // 2026-12-13 修：换的时候只就地换流里来的三类，别处的留在原位（见 ./消息块.js）。
    const 收流 = () => {
      const 块们 = 装配.快照().map(x => {
        if (x.kind === 'tool') {
          return {
            type: 'tool',
            名: x.name,
            参: x.args,
            出: x.result,
            态: x.state,
            失败: x.failed === true,
            进展: x.进展 ?? null,
            图们: x.图们 ?? [],
            id: x.callId ?? '',
            过程: 读过程(x.callId) ?? null
          };
        }
        return {
          type: x.kind === 'think' ? 'think' : 'text',
          text: x.text
        };
      });
      改末条(它id, 条 => {
        // 就地替换（2026-12-13）：流里来的三类块按顺序换成新的，
        // 别处塞进来的（审批卡、提示、心跳标记）留在原来的位置。
        // 以前是把它们全推到末尾重排——审批卡会随着长命继续说话被挤到最后，
        // 用户看着就像「卡飘走了、还多了一张」（用户 20:08 重启后实测）。
        条.parts = 换流块(条.parts, 块们);
      });
    };
    // 冲刷节拍已停（2026-12-10 阶段 3C）：以前每三帧收流一次，每次都换掉整页 state，
    // 实测每秒 19.4 次整页重渲染、150 次 marked.parse、150 次工具卡重画。
    // 现在正文只活在流缓冲里，由流尾巴自己订阅着画；
    // 消息体（parts）只在出工具、工具出结果、这一轮结束时落一次。
    const 装配 = 建装配器();
    let 本轮正文 = "";
    念到哪个字 = 0;
    // 这一轮的网络请求挂上中断器（2026-12-11）：点停止能当场断，界面不用等服务端收尾
    本轮控 = typeof AbortController === 'function' ? new AbortController() : null;
    try {
      const res = await fetch(接口('/chat'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        signal: 本轮控?.signal,
        body: JSON.stringify({
          messages: [{
            role: 'user',
            content: 文 === '' ? '（看附件）' : 文
          }],
          图片们: [...图片们.map(x => x.路径), ...文件们.map(x => x.路径), ...输入里的路径],
          mode: 干活档 ? 'work' : 'chat',
          目标: 目标档 === true
        })
      });
      if (!res.ok || !res.body) {
        // 409 是「上一轮还在收尾」，不是连不上（2026-12-11）：把服务端那句话原样给人看。
        let 话 = '连不上：' + res.status;
        if (res.status === 409) {
          话 = '上一轮还在收尾，等它落地再发';
          try {
            const 体 = await res.json();
            if (体 && typeof 体.错误 === 'string' && 体.错误 !== '') 话 = 体.错误;
          } catch {/* 读不出就用默认那句 */}
        }
        if (res.status === 429) {
          // 429 是预算闸（2027-01-01）：今天花超了，模型一次都不许调。
          话 = '今天的额度用完了，不许再调模型（预算闸拦下的）';
          try {
            const 体 = await res.json();
            if (体 && typeof 体.错误 === 'string' && 体.错误 !== '') 话 = 体.错误;
          } catch {/* 读不出就用默认那句 */}
        }
        改末条(它id, 条 => {
          条.流式 = false;
          条.parts.push({
            type: 'error',
            text: 话,
            原话: 文
          });
        });
        return;
      }
      const 读 = res.body.getReader();
      const 解 = new TextDecoder();
      let 缓 = '';
      while (true) {
        const {
          done,
          value
        } = await 读.read();
        if (done) break;
        缓 += 解.decode(value, {
          stream: true
        });
        const 段们 = 缓.split('\n\n');
        缓 = 段们.pop() ?? '';
        for (const 段 of 段们) {
          const 行 = 段.trim();
          if (!行.startsWith('data:')) continue;
          const 载 = 行.slice(5).trim();
          if (载 === '[DONE]') continue;
          let obj;
          try {
            obj = JSON.parse(载);
          } catch {
            continue;
          }
          if (obj.kind === 'error') {
            改末条(它id, 条 => {
              条.流式 = false;
              条.parts.push({
                type: 'error',
                text: '出错了：' + obj.delta,
                原话: 文
              });
            });
          } else if (obj.源) {
            // 子代理内部的事件（2026-12-24）：不进主流，归到对应委派卡的「过程」里。
            // 为什么先判 源：子代理的工具事件跟主脑的长得一样（kind:'tool'），
            // 不先拦一道，装配器会把它当成主脑的工具，在主流里多画一张卡。
            记子事件(obj.id, obj);
            收流();
          } else if (obj.kind === 'agent') {
            // 派活生命周期（2026-12-24）：后端早就在推，前端以前收到就丢。
            记派活(obj.id, obj);
            收流();
          } else if (obj.kind === 'goal') {
            // 目标模式（2026-12-24）：攒成一张目标卡，放在这条消息的最前面。
            // 目标卡不是流里来的块（消息块.js 的 流块类 不认它），所以 收流 不会把它冲掉。
            改末条(它id, 条 => {
              let 卡 = 条.parts.find(p => p.type === 'goal');
              if (卡 === undefined) {
                卡 = {
                  type: 'goal',
                  事件们: []
                };
                条.parts.unshift(卡);
              }
              卡.事件们.push(obj);
            });
          } else if (obj.kind === 'reason') {
            报状态('在想');
            流.写思(obj.delta);
            装配.思考(obj.delta);
          } else if (obj.kind === 'text') {
            本轮正文 += String(obj.delta ?? "");
            报状态('在写');
            // 边写边念：从「念到哪个字」往后看，凑出整句就先送合成（2026-12-01）
            if (自动念) {
              // 攒够再念（2026-12-03 修碎句）：以前每来一小段就合成一句，
              // 听着是一截一截的。现在至少攒到 60 字，或者凑够一个长句（>=20 字带句末标点）才送。
              const 没念过的 = 本轮正文.slice(念到哪个字);
              // 位置按原文算（2026-12-06）：以前 念到哪个字 += 攒.length，
              // 可切句会去空格、并短句，字数对不上，偏移往回飘，末尾就念两遍。
              const {
                整句们,
                位置们
              } = 切句(没念过的);
              const 起点 = 念到哪个字;
              let 攒 = '';
              for (let i = 0; i < 整句们.length; i += 1) {
                const 句 = 整句们[i];
                攒 += 句;
                const 收得住 = /[。！？!?…]$/.test(句.trim());
                if (收得住 || 攒.length >= 160) {
                  排队念(攒);
                  念到哪个字 = 起点 + 位置们[i];
                  攒 = '';
                }
              }
            }
            推过 += String(obj.delta ?? '').length;
            流.写文(obj.delta);
            装配.正文(obj.delta);
          } else if (obj.kind === 'tool') {
            // 前面那段话落进消息体，尾巴清空（清空会通知订阅者，尾巴立刻收掉，两边不重复）
            收流();
            流.清空();
            // 工具一开，说明前面那段话说完了：把剩下没念的念掉（2026-12-01）
            if (自动念) {
              const 剩 = 本轮正文.slice(念到哪个字).trim();
              if (剩 !== '') {
                排队念(剩);
                念到哪个字 = 本轮正文.length;
              }
            }
            报状态('在调 ' + obj.名);
            装配.开始工具(obj.名, obj.参, obj.id);
            收流();
          } else if (obj.kind === 'tool进度') {
            // 长命令跑着时的实时进展（2026-12-22）：只更新当前这张卡，不新开一张。
            装配.工具进度(obj);
            收流();
          } else if (obj.kind === 'tool结果') {
            装配.工具结果(obj.出, obj.失败 === true, obj.id, obj.名, obj.图们);
            收流();
          } else if (obj.kind === 'ask') {
            // 2026-12-25：跟审批卡一样，不再走 App 的整屏弹框（设框）——
            // 收进这条消息的 parts，由 对话.jsx 的弹层画在输入框上面，一个位置两种卡。
            改末条(它id, 条 => {
              条.parts.push({
                type: 'ask',
                id: obj.id,
                问题: obj.问题 ?? '',
                选项们: Array.isArray(obj.选项们) ? obj.选项们 : []
              });
            });
            滚到底();
          } else if (obj.kind === 'approval') {
            // 审批不弹窗（2026-12-02 照 DSH）：直接作为一条卡片长在对话里
            改末条(它id, 条 => {
              条.parts.push({
                type: 'approval',
                id: obj.id,
                工具: obj.工具,
                路径们: Array.isArray(obj.路径) ? obj.路径 : [],
                原因: obj.原因 ?? ''
              });
            });
            滚到底();
          } else if (obj.kind === 'tools') {
            // 工具有装卸（2026-12-07）：提示一下，让人点刷新；不自动重载，怕冲掉正在打的字。
            通知状态('工具有变动（' + String(obj.动作 ?? '') + ' ' + String(obj.名 ?? '') + '），点侧栏顶上那个刷新');
          } else if (obj.kind === 'nudge') {
            设提醒(obj);
          } else if (obj.kind === 'compact') {
            if (obj.阶段 === '状态') {
              if (设压缩态) 设压缩态(obj.压缩态 ?? null);
            } else {
              if (obj.归档) {
                改末条(它id, 条 => {
                  条.parts.push({
                    type: 'note',
                    级: 'cut',
                    text: `（压缩了一段：${obj.条} 条 → 归档 ${obj.归档}）`
                  });
                });
              }
              if (obj.压缩态 !== undefined && 设压缩态) 设压缩态(obj.压缩态 ?? null);
            }
          } else if (obj.kind === 'checkpoint') {
            // 自动点/手动点/退回完成：刷新检查点页和对话条，不进消息。
            发检查点事件(obj);
          } else if (obj.kind === 'checkpoint询问') {
            // 主脑调 checkpoint_restore：挂在壳根的确认框。超时只让已弹出的那张失效。
            if (设检查点询问) {
              if (obj.过期) {
                设检查点询问(旧 => 旧 && String(旧.令牌 ?? 旧.token ?? '') === String(obj.令牌 ?? '') ? {
                  ...旧,
                  过期: true
                } : 旧);
              } else {
                设检查点询问({
                  ...obj
                });
              }
            }
          } else if (obj.kind === 'heartbeat') {
            改末条(它id, 条 => {
              条.parts.unshift({
                type: 'heartbeat',
                ...obj
              });
            });
          } else if (obj.kind === 'prompt') {
            改末条(它id, 条 => {
              条.注入 = obj.清单 ?? [];
            });
          } else if (obj.kind === 'usage') {
            设用量(obj);
          } else if (obj.kind === 'cut') {
            改末条(它id, 条 => {
              条.parts.push({
                type: 'note',
                级: 'cut',
                text: obj.delta
              });
            });
          }
          滚到底();
        }
      }
      if (推过 === 0) 改末条(它id, 条 => {
        条.parts.push({
          type: 'note',
          级: 'cut',
          text: '这一轮没有正文出来。'
        });
      });
    } catch (e) {
      // 自己点停的那一下不算出错（2026-12-11）：abort 会以 AbortError 冒出来
      if (e?.name === 'AbortError') {
        改末条(它id, 条 => {
          条.流式 = false;
          条.parts.push({
            type: 'note',
            级: 'cut',
            text: '（你叫停了，这一轮停在这儿）'
          });
        });
      } else {
        改末条(它id, 条 => {
          条.流式 = false;
          条.parts.push({
            type: 'error',
            text: '断了：' + (e?.message ?? e),
            原话: 文
          });
        });
      }
    } finally {
      本轮控 = null;
      // 收尾前先把流缓冲里剩下的落进消息（2026-12-02），不然最后那截会丢
      装配.收尾();
      收流();
      流.清空();
      // 这一轮跑了多久（2026-12-24）：历史那条路后端算好了「秒」，正在跑的这一轮没有，
      // 界面以前只能拿「消息时间 − 用户开口」兜底——那是响应延迟，恒等于 1 秒。
      // 这里自己算整轮时长：用户开口 → 这一轮收尾。
      const 整轮秒 = Math.round((Date.now() - Number(我条.时间 ?? Date.now())) / 1000);
      改末条(它id, 条 => {
        条.流式 = false;
        条.秒 = 整轮秒 > 0 ? 整轮秒 : 0;
      });
      设忙(false);
      报状态('');
      滚到底();
      // 一轮完了不再整页重建（2026-12-03）：重建会把纯文本换成 markdown 渲染，行高变，
      // 就是你看到的「最后跳一下」。seq 先不补，等下次切会话或刷新页面时再带上。
      // 自动念：不用再点那个喇叭（2026-11-30 用户要的）
      // 收尾：最后那截补念，已经念过的不重念
      if (自动念 && 本轮正文.trim() !== '') {
        const 剩 = 本轮正文.slice(念到哪个字).trim();
        if (剩 !== '') {
          排队念(剩);
          念到哪个字 = 本轮正文.length;
        }
      }
    }
  }, [输入, 忙, 图片们, 文件们, 条们, 设条们, 设忙, 通知状态, 刷新, 自动念, 排队念, 切句, 改末条, 滚到底, 设检查点询问]);
  return 发;
}// 专注模式（2026-12-05 从 部件-对话 抽出来的钩子）
// 0 正常，1 收右栏，2 右栏和侧栏都收。记在 localStorage，重开还是上次那样。
// Esc 退回 0；级 2 时给 body 挂 zen 类（布局靠 CSS，不靠这里改结构）。
function use专注() {
  const [专注, 设专注] = reactExports.useState(() => {
    try {
      return Math.min(2, Math.max(0, Number(localStorage.getItem('专注级') ?? 0) || 0));
    } catch {
      return 0;
    }
  });
  const 改专注 = reactExports.useCallback(级 => {
    const v = Math.min(2, Math.max(0, 级));
    设专注(v);
    try {
      localStorage.setItem('专注级', String(v));
    } catch (e) {
      静默(e, '专注');
    }
    try {
      document.body.classList.toggle('zen', v >= 2);
    } catch (e) {
      静默(e, '专注');
    }
  }, []);

  // Esc 退出专注
  reactExports.useEffect(() => {
    const 按 = e => {
      if (e.key === 'Escape') 改专注(0);
    };
    document.addEventListener('keydown', 按);
    return () => document.removeEventListener('keydown', 按);
  }, [改专注]);

  // 页面刚开时把侧栏也收好
  reactExports.useEffect(() => {
    try {
      document.body.classList.toggle('zen', 专注 >= 2);
    } catch (e) {
      静默(e, '专注');
    }
  }, [专注]);
  return {
    专注,
    改专注
  };
}// 工作台状态（2026-12-25 · M0 从「预览面板」升级）：页签状态 + 宽度 + 开关 + 恢复补内容。
// 宽度写进 CSS 变量 --pw，让整页往左让；根节点挂 data-预览，右栏让位（沿用旧机制）。
const 存键 = '工作台页签';
const 宽键 = '工作台宽';
function 读宽() {
  try {
    const n = Number(localStorage.getItem(宽键) ?? localStorage.getItem('预览宽'));
    return n >= 380 && n <= 1200 ? n : 520;
  } catch {
    return 520;
  }
}
function use工作台(通知状态) {
  const [工作台开, 设工作台开] = reactExports.useState(false);
  const [态, 设态] = reactExports.useState(() => {
    try {
      return 读页签(localStorage.getItem(存键)) ?? 空态();
    } catch {
      return 空态();
    }
  });
  const [宽度, 设宽度原] = reactExports.useState(读宽);
  const 补过 = reactExports.useRef(new Set());
  const 设宽 = reactExports.useCallback(w => {
    const n = Math.max(380, Math.min(1200, Math.round(Number(w) || 520)));
    设宽度原(n);
    try {
      localStorage.setItem(宽键, String(n));
    } catch (e) {
      静默(e, '工作台');
    }
  }, []);

  // 页签骨架落盘
  reactExports.useEffect(() => {
    try {
      localStorage.setItem(存键, 存页签(态));
    } catch (e) {
      静默(e, '工作台');
    }
  }, [态]);

  // 占多宽：整页往左让；关掉就还回去
  reactExports.useEffect(() => {
    document.documentElement.style.setProperty('--pw', 工作台开 ? 宽度 + 'px' : '0px');
    const 根 = document.documentElement;
    if (工作台开) 根.setAttribute('data-预览', '开');else 根.removeAttribute('data-预览');
    return () => {
      根.style.setProperty('--pw', '0px');
      根.removeAttribute('data-预览');
    };
  }, [工作台开, 宽度]);
  const 开工作台 = reactExports.useCallback(() => 设工作台开(true), []);
  const 关工作台 = reactExports.useCallback(() => 设工作台开(false), []);

  // 长命操作浏览器（2026-12-25 · M3）：壳推过来的事件——开/聚焦/关页签、可操作、操作中。
  // 用户把当前页签「锁」住了，长命开/切别的页签就不抢画面（只加页签，不切当前）。
  reactExports.useEffect(() => {
    const 听 = typeof window !== 'undefined' ? window.壳?.浏览器?.监听 : undefined;
    if (typeof 听 !== 'function') return undefined;
    const 当前锁着 = 旧 => {
      const 现 = (旧?.页签们 ?? []).find(x => x.id === 旧?.当前);
      return !!(现 && 现.类 === '浏览器' && 现.锁 === true);
    };
    let 止 = null;
    try {
      止 = 听(事 => {
        if (!事 || typeof 事 !== 'object') return;
        const id = String(事.id ?? '');
        if (id === '') return;
        if (事.类型 === '开页签') {
          const 项 = {
            类: '浏览器',
            id,
            标题: 事.标题 || 事.地址 || '新网页',
            地址: 事.地址 || 'about:blank',
            来源: 事.来源 === '我' ? '我' : '长命',
            状态: 事.状态 === '载入中' ? '载入中' : '就绪',
            可操作: 事.可操作 === true,
            操作中: false
          };
          设工作台开(true);
          设态(旧 => 收长命页签(旧, 项, {
            不抢: 当前锁着(旧)
          }));
        } else if (事.类型 === '聚焦页签') {
          设工作台开(true);
          设态(旧 => 当前锁着(旧) && 旧.当前 !== id ? 旧 : 切页签(旧, id));
        } else if (事.类型 === '关页签') {
          设态(旧 => 关页签(旧, id));
        } else if (事.类型 === '可操作') {
          设态(旧 => 更新页签(旧, id, {
            可操作: 事.可操作 === true
          }));
        } else if (事.类型 === '操作中') {
          设态(旧 => 更新页签(旧, id, {
            操作中: 事.开 === true
          }));
        }
      });
    } catch {
      止 = null;
    }
    return () => {
      if (typeof 止 === 'function') {
        try {
          止();
        } catch {/* 已经没了 */}
      }
    };
  }, []);

  // 页签没了（关掉或超上限被淘汰）就把壳里的浏览器视图也收掉，别留看不见的页面占内存。
  const 浏览器id们 = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const 现 = new Set((态?.页签们 ?? []).filter(x => x?.类 === '浏览器').map(x => x.id));
    const 上 = 浏览器id们.current;
    浏览器id们.current = 现;
    if (上 === null) return;
    for (const id of 上) {
      if (现.has(id)) continue;
      try {
        window.壳?.浏览器?.关?.(id)?.catch?.(() => {});
      } catch (e) {
        静默(e, '工作台');
      }
    }
  }, [态?.页签们]);

  // 开预览（2026-12-25 加第三参）：回 true/false，给「附件先试原路径、看不了再拷」用。
  const 开预览 = reactExports.useCallback(async (路径, 来源 = '我', 选项 = {}) => {
    try {
      const r = await fetch(接口('/artifact?path=') + encodeURIComponent(String(路径 ?? '')));
      const d = await r.json();
      if (!d || !d.ok) {
        if (选项?.静默 !== true) 通知状态(d?.错误 ?? '打不开');
        return false;
      }
      设态(旧 => 开页签(旧, {
        类: '文件',
        标题: String(选项?.标题 ?? d.名 ?? ''),
        路径: d.路径 ?? String(路径 ?? ''),
        来源,
        种: d.种,
        字节: d.字节,
        文本: d.文本 ?? '',
        提示: d.提示 ?? '',
        转换错误: d.转换错误 ?? '',
        截了: !!d.截了,
        状态: '就绪'
      }));
      设工作台开(true);
      return true;
    } catch (e) {
      if (选项?.静默 !== true) 通知状态('打不开：' + (e?.message ?? e));
      return false;
    }
  }, [通知状态]);
  const 开页签$1 = reactExports.useCallback(项 => {
    const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {};
    补过.current.clear();
    设态(旧 => 开页签(旧, 来));
    设工作台开(true);
  }, []);

  // 开审查页签（2026-12-25 · M4）：单个文件的 git 改动、整个仓库的未提交改动，或两版文本对比。
  const 开审查 = reactExports.useCallback((路径 = '', 选项 = {}) => {
    const 旧路径 = String(选项?.旧路径 ?? '');
    const 新路径 = String(选项?.新路径 ?? '');
    const 两版 = 旧路径 !== '' && 新路径 !== '';
    const 基准 = 两版 ? '两版' : String(选项?.基准 ?? 'HEAD');
    const 名 = 两版 ? 旧路径.split(/[\\/]/).pop() + ' → ' + 新路径.split(/[\\/]/).pop() : String(路径 ?? '').split(/[\\/]/).pop();
    const 标题 = String(选项?.标题 ?? (两版 ? '两版对比' : String(路径 ?? '') !== '' ? '改动 · ' + 名 : '未提交改动'));
    const 项 = 两版 ? {
      类: '审查',
      标题,
      路径: 旧路径 + ' → ' + 新路径,
      旧路径,
      新路径,
      基准,
      来源: 选项?.来源 ?? '我',
      状态: '就绪'
    } : {
      类: '审查',
      标题,
      路径: String(路径 ?? ''),
      基准,
      来源: 选项?.来源 ?? '我',
      状态: '就绪'
    };
    补过.current.clear();
    设态(旧 => 开页签(旧, 项));
    设工作台开(true);
  }, []);
  const 关页签$1 = reactExports.useCallback(id => 设态(旧 => 关页签(旧, id)), []);
  const 切页签$1 = reactExports.useCallback(id => 设态(旧 => 切页签(旧, id)), []);

  // 恢复出来的文件页签只有路径：当前激活的那份去 /preview 补一次内容
  const 当前 = 态.页签们.find(x => x.id === 态.当前);
  const 当前id = 当前?.id ?? '';
  const 当前要补 = 当前 !== undefined && 当前.类 === '文件' && 当前.种 === undefined && 当前.状态 !== '载入中' && 当前.状态 !== '失败';
  reactExports.useEffect(() => {
    if (!工作台开 || !当前要补 || 当前id === '') return;
    if (补过.current.has(当前id)) return;
    补过.current.add(当前id);
    const 路径 = 当前.路径;
    设态(旧 => 更新页签(旧, 当前id, {
      状态: '载入中',
      错误: ''
    }));
    fetch(接口('/artifact?path=') + encodeURIComponent(String(路径 ?? ''))).then(r => r.json()).then(d => {
      if (!d || !d.ok) {
        设态(旧 => 更新页签(旧, 当前id, {
          状态: '失败',
          错误: d?.错误 ?? '打不开'
        }));
        return;
      }
      设态(旧 => 更新页签(旧, 当前id, {
        状态: '就绪',
        标题: d.名 ?? 当前.标题,
        种: d.种,
        字节: d.字节,
        文本: d.文本 ?? '',
        提示: d.提示 ?? '',
        转换错误: d.转换错误 ?? '',
        截了: !!d.截了
      }));
    }).catch(e => {
      设态(旧 => 更新页签(旧, 当前id, {
        状态: '失败',
        错误: String(e?.message ?? e)
      }));
    });
  }, [工作台开, 当前要补, 当前id]);
  return {
    工作台开,
    设工作台开,
    开工作台,
    关工作台,
    态,
    设态,
    宽度,
    设宽,
    开预览,
    开审查,
    开页签: 开页签$1,
    关页签: 关页签$1,
    切页签: 切页签$1
  };
}// 收件（2026-12-05 从 部件-对话 抽出来的钩子；2026-12-25 加「点附件预览」）
// 拖和粘贴共用一条路：壳里能拿到真实路径就直接引用，拿不到就上传到地盘换路径。
// 图最多留四张，其他文件最多六个——多了会把账本和上下文撑爆。
// 点附件卡片预览时：原路径直接能看就看；看不了（如桌面文件在允许根外）才懒拷一份到 工作篮\附件。
function use收件(通知状态, 开预览) {
  const [图片们, 设图片们] = reactExports.useState([]);
  const [文件们, 设文件们] = reactExports.useState([]);

  /** 把 File 传一份到 工作篮\附件，回 { 路径, 名 }；失败回 null。 */
  const 传一份 = async f1 => {
    const 是图 = String(f1?.type || '').startsWith('image/');
    const 名 = f1?.name && f1.name !== 'image.png' ? f1.name : '粘贴-' + Date.now() + (是图 ? '.png' : '.bin');
    try {
      const 缓冲 = await f1.arrayBuffer();
      const r = await fetch(接口('/upload'), {
        method: 'POST',
        headers: {
          'content-type': 'application/octet-stream',
          'x-file-name': encodeURIComponent(名)
        },
        body: 缓冲
      });
      const d = await r.json();
      if (!d || !d.ok) {
        通知状态('附件传不上去：' + (d?.错误 ?? ''));
        return null;
      }
      return {
        路径: d.路径,
        名: d.名 ?? 名
      };
    } catch (err) {
      通知状态('附件传不上去：' + (err?.message ?? err));
      return null;
    }
  };
  const 收件 = async 件们 => {
    if (件们.length === 0) return;
    for (const f1 of 件们) {
      const 是图 = String(f1.type || '').startsWith('image/');
      // 在桌面壳里能拿到真实路径：有就先引用原文件（聊天照旧用原路径；预览时再看要不要拷）
      let 真路 = '';
      try {
        真路 = window?.壳?.本机路径?.(f1) ?? '';
      } catch (e) {
        静默(e, '收件');
      }
      if (真路 !== '') {
        const 名0 = f1.name || 真路.split(/[\\/]/).pop() || '文件';
        const 项 = {
          路径: 真路,
          名: 名0,
          文件: f1
        };
        if (是图) 设图片们(旧 => [...旧, 项].slice(0, 4));else 设文件们(旧 => [...旧, 项].slice(0, 6));
        continue;
      }
      const 上 = await 传一份(f1);
      if (上 === null) continue;
      const 项 = {
        路径: 上.路径,
        名: 上.名
      };
      if (是图) 设图片们(旧 => [...旧, 项].slice(0, 4));else 设文件们(旧 => [...旧, 项].slice(0, 6));
    }
  };

  /** 点附件卡片：在工作台开预览。原路径看不了就懒拷一份到附件目录（只拷一次）。 */
  const 预览附件 = async 项 => {
    if (!项 || typeof 开预览 !== 'function') return;
    const 名 = 项.名 || '';
    if (项.预览路径) {
      await 开预览(项.预览路径, '我', {
        标题: 名
      });
      return;
    }
    if (项.路径) {
      const 好 = await 开预览(项.路径, '我', {
        静默: true,
        标题: 名
      });
      if (好) return;
    }
    if (!项.文件) return;
    const 上 = await 传一份(项.文件);
    if (上 === null) return;
    const 补 = 旧 => 旧.map(x => x === 项 ? {
      ...x,
      预览路径: 上.路径
    } : x);
    设文件们(补);
    设图片们(补);
    await 开预览(上.路径, '我', {
      标题: 名
    });
  };
  const 粘贴进来 = e => {
    const 件们 = [...(e.clipboardData?.files ?? [])].filter(Boolean);
    if (件们.length === 0) return;
    e.preventDefault();
    void 收件(件们);
  };

  // 拖文件进对话框：松手就上传，返回本机路径
  const 拖进来 = e => {
    const 件们 = [...(e.dataTransfer?.files ?? [])].filter(Boolean);
    if (件们.length === 0) return;
    e.preventDefault();
    void 收件(件们);
  };
  return {
    图片们,
    设图片们,
    文件们,
    设文件们,
    收件,
    粘贴进来,
    拖进来,
    预览附件
  };
}// 对话（2026-12-01 从 App.jsx 整块搬出来）：消息流 + 预览 + 输入区。
// 它自己管自己的状态；壳只递进来「消息、忙不忙、用量、提醒」这几样。
function 对话({
  条们,
  设条们,
  忙,
  设忙,
  通知状态,
  用量,
  设用量,
  提醒,
  设提醒,
  清提醒,
  压缩态,
  设压缩态,
  刷新,
  设框,
  有框 = false,
  可见 = true,
  当前号 = '',
  开检查点 = null,
  设检查点询问 = null
}) {
  const 检查点表 = 用检查点列表(当前号, 忙);
  // 一次只画这么多条，多的收在上面：三百多条全画一遍，打字会卡（2026-12-01）
  const [显示条数, 设显示条数] = reactExports.useState(40);
  reactExports.useEffect(() => {
    设报语音错(m => 通知状态(m + "（点一下页面再试）"));
  }, [通知状态]);
  // 预览那摊抽成钩子了（2026-12-05）：状态、宽度、开哪份都归 预览.js。
  const {
    工作台开,
    开工作台,
    关工作台,
    态: 工作台态,
    设态: 设工作台态,
    宽度: 工作台宽,
    设宽: 设工作台宽,
    开预览,
    开审查
  } = use工作台(通知状态);
  // 本轮交付（2026-12-25 · M0）：最近一条带 present 交付物的消息；工作台空着的时候直接摆出来
  const 本轮交付们 = reactExports.useMemo(() => {
    const 条列 = Array.isArray(条们) ? 条们 : [];
    for (let i = 条列.length - 1; i >= 0; i -= 1) {
      const 件们 = 抠交付们(条列[i]?.parts);
      if (件们.length > 0) return 件们;
    }
    return [];
  }, [条们]);
  const [输入, 设输入] = reactExports.useState('');
  // 审批卡 / 提问卡（2026-12-25）：都住在输入框上面的弹层里，共用这一份「已答」表。
  // 点一下就下去（审批记 允许/拒绝，提问记 答了）。
  const [审批答, 设审批答] = reactExports.useState({});
  const 设审批态 = reactExports.useCallback((id, 态) => {
    if (!id) return;
    设审批答(旧 => ({
      ...旧,
      [id]: 态
    }));
  }, []);
  const 待审们 = reactExports.useMemo(() => {
    const 出 = [];
    for (const 条 of 条们) {
      for (const p of 条.parts ?? []) {
        if (p?.type !== 'approval' && p?.type !== 'ask') continue;
        if (审批答[p.id]) continue; // 点过了：不上了
        出.push(p);
      }
    }
    return 出;
  }, [条们, 审批答]);
  const [拖, 设拖] = reactExports.useState(false);
  // 收件（图/文档）也抽成钩子了（2026-12-05）：上传、真实路径、数量上限都在 收件.js。
  const {
    图片们,
    设图片们,
    文件们,
    设文件们,
    收件,
    粘贴进来,
    拖进来,
    预览附件
  } = use收件(通知状态, 开预览);
  // 自动念：说完就念，不用点（2026-11-30 用户要的）；默认开，记在浏览器里
  const [自动念, 设自动念] = reactExports.useState(() => localStorage.getItem('自动念') !== '关');
  // 干活档位（2026-12-23）：'work' 走任务闭环（改文件必验证），'chat' 走对话轮。默认关。
  const [干活档, 设干活档] = reactExports.useState(() => localStorage.getItem('干活档') === '开');
  // 目标档（2026-12-24）：独立第三档，不跟干活档叠着开——
  // 目标模式有它自己的收工判定（逐步验收 + critic 拿任务判据审），
  // 跟干活档的「改文件必验证」不是一回事，混在一个开关里以后会互相牵制。
  const [目标档, 设目标档] = reactExports.useState(() => localStorage.getItem('目标档') === '开');
  const 底 = reactExports.useRef(null);
  // 滚动探针（2026-12-03）留下的空壳：2026-12-06 拆掉，别再留一条死声明
  // 计数（2026-12-03 临时诊断）：分清是「我们自己贴底」还是「浏览器/别处」在动
  reactExports.useRef(0);
  reactExports.useRef(0);
  // 专注模式抽成钩子了（2026-12-05）：逻辑在 专注.js，这里只管拿。
  const {
    专注,
    改专注
  } = use专注();

  // 拖文件进来（2026-12-02 重写）：跟粘贴共用一套「收件」——上传到地盘、拿回路径。
  // 以前那种「非图片就写一句不认」的做法撤了：视频、音频、压缩包都能收。
  reactExports.useEffect(() => {
    const 进来 = e => {
      e.preventDefault();
    };
    const 放下 = e => {
      e.preventDefault();
      const 些 = [...(e.dataTransfer?.files ?? [])].filter(Boolean);
      if (些.length === 0) return;
      void 收件(些);
    };
    window.addEventListener('dragover', 进来);
    window.addEventListener('drop', 放下);
    return () => {
      window.removeEventListener('dragover', 进来);
      window.removeEventListener('drop', 放下);
    };
  }, []);

  // 「跟不跟」搬进 滚动跟随.js 了（2026-12-25）：离底多远算跟着、什么时候停跟，
  // 那儿一处说了算，别在这儿再留一份半吊子的。

  // 滚动交给 滚动跟随.js（2026-12-03 照 DSH 重写）：这里只留几个转交的壳，
  // 老代码还在调它们（扩窗、首次定位、发送后贴底），行为统一由控制器决定。
  const {
    强制贴底,
    是否跟随
  } = 用滚动跟随(底, 可见);
  const 取滚动盒 = reactExports.useCallback(起点 => {
    let el = 起点;
    while (el && el !== document.body) {
      if (el.scrollHeight > el.clientHeight + 4) return el;
      el = el.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }, []);
  const 滚到底 = reactExports.useCallback(强制 => {
    const 盒 = 底.current ? 取滚动盒(底.current) : null;
    if (!盒) return;
    // 关键（2026-12-03）：发送循环每来一个包都会喊一次滚到底。
    // 这里以前无条件贴底，等于每个字都把人按回底部——被拽就是它。
    // 2026-12-25 18:20：不再自己拿距离判断，改听滚动跟随的「跟随意图」——
    // 你往上滚了就算走开了，内容再变高也不碰你的视口；
    // 滑回底部才恢复跟随（那边管阈值，这里只管听不听它的）。
    if (强制 === true) {
      强制贴底(盒);
      return;
    }
    if (!是否跟随()) return;
    强制贴底(盒);
  }, [取滚动盒, 强制贴底, 是否跟随]);
  const 记滚动 = reactExports.useCallback(() => {}, []);

  /**
   * 首次挂载、以及第一次拿到历史时，直接落到底——不要「先画在顶上再滑下来」。
   * 用 useLayoutEffect：在浏览器绘制之前就把位置定好，看不见那一下闪（2026-12-02）。
   */
  const 首次定位 = reactExports.useRef(false);
  // 第一次定位好之前不显示内容（2026-12-02）：这样绝不会让你看见「从顶上滑下来」那一下
  const [就绪, 设就绪] = reactExports.useState(false);
  // 兜底：真是一条消息都没有的会话，也不能一直藏着（2026-12-02）
  reactExports.useEffect(() => {
    const t = setTimeout(() => 设就绪(true), 900);
    return () => clearTimeout(t);
  }, []);

  // （开机补贴的 7 个定时器已删：2026-12-03 换成上面的 ResizeObserver）
  reactExports.useLayoutEffect(() => {
    const 盒 = 底.current ? 取滚动盒(底.current) : null;
    if (!盒) return;
    if (条们.length === 0) return;
    if (首次定位.current) return;
    首次定位.current = true;
    盒.scrollTop = 盒.scrollHeight;
    设就绪(true);
  }, [条们.length]);

  /**
   * 窗口化（2026-12-02 用户要的「虚拟化」）：
   * 只挂最近 40 条，往上滚到顶再多放 40 条，放之前记高度、放完补回滚动位置，
   * 看着就像「翻上去了」，而不是被弹回顶上。
   */
  const 扩窗 = reactExports.useCallback(() => {
    if (条们.length <= 显示条数) return;
    const 盒 = 底.current ? 取滚动盒(底.current) : null;
    const 旧高 = 盒?.scrollHeight ?? 0;
    const 旧顶 = 盒?.scrollTop ?? 0;
    设显示条数(n => n + 40);
    requestAnimationFrame(() => {
      const 新盒 = 底.current ? 取滚动盒(底.current) : null;
      if (!新盒) return;
      新盒.scrollTop = 新盒.scrollHeight - 旧高 + 旧顶;
    });
  }, [条们.length, 显示条数]);
  const 滚动时 = reactExports.useCallback(() => {
    const 盒 = 底.current ? 取滚动盒(底.current) : null;
    if (!盒) return;
    if (盒.scrollTop < 120) 扩窗();
    记滚动();
  }, [扩窗, 记滚动]);

  // 按 id 定位（2026-12-10 不发飘）：以前认「数组最后一条」，
  // 一轮进行中消息列表被换过的话，最后一条可能已经是别的消息，话就写错地方。
  // 找不到就什么都不改——宁可不动，也不写错地方。
  const 改末条 = reactExports.useCallback((id, 改法) => {
    设条们(旧 => {
      if (旧.length === 0) return 旧;
      const 位 = 旧.findIndex(x => x.id === id);
      if (位 < 0) return 旧;
      const 新 = 旧.slice();
      const 末 = {
        ...新[位],
        parts: 新[位].parts.slice()
      };
      改法(末);
      新[位] = 末;
      return 新;
    });
  }, [设条们]);
  // 藏起来再回来（2026-12-10 不发飘）：display:none 时滚动位置算不出来。
  // 2026-12-25：交给 滚动跟随.js 管——它记着刚才是「跟着」还是「走开了」：
  // 跟着就重新贴底；走开了就留在原来那位置（别再一把把人拽到底）。

  reactExports.useEffect(() => {
    滚到底();
  }, [条们, 滚到底]);
  const 删条 = reactExports.useCallback(条 => {
    const 数 = (条.seqs ?? [条.seq]).length;
    设框({
      标题: '删掉这条？',
      说明: `会从这一轮起不再带上它（${数} 个片段，含它的思考和工具结果）。账本不动，回放还在。`,
      确定: '删',
      动作: async () => {
        try {
          await fetch(接口('/drop'), {
            method: 'POST',
            headers: {
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              seq: 条.seq,
              seqs: 条.seqs ?? [条.seq]
            })
          });
          await 刷新();
        } catch (e) {
          设框({
            标题: '删不掉',
            说明: e.message
          });
        }
      }
    });
  }, [刷新, 设框]);
  const 改条 = reactExports.useCallback(条 => {
    const 正文 = (条.parts ?? []).filter(p => p.type === 'text').map(p => p.text).join('');
    const 思考 = (条.parts ?? []).filter(p => p.type === 'think').map(p => p.text).join('');
    const 字段们 = [{
      名: '文本',
      标签: '正文',
      值: 正文,
      多行: 6
    }];
    if (条.role === 'you') 字段们.push({
      名: '思考',
      标签: '思考（毒通常在这儿）',
      值: 思考,
      多行: 8
    });
    设框({
      标题: 条.role === 'me' ? '改你说的这句' : '改我说的这句',
      说明: 'Ctrl+回车 确定。改过的会标「改过」，以后分得清哪句是原话。',
      字段们,
      确定: '保存',
      动作: async 值 => {
        try {
          const r = await fetch(接口('/edit'), {
            method: 'POST',
            headers: {
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              seq: 条.seq,
              文本: String(值.文本 ?? ''),
              ...(条.role === 'you' ? {
                思考: String(值.思考 ?? '')
              } : {})
            })
          });
          const d = await r.json();
          if (!d.ok) {
            设框({
              标题: '没改成',
              说明: d.错误 ?? ''
            });
            return;
          }
          await 刷新();
        } catch (e) {
          设框({
            标题: '没改成',
            说明: e.message
          });
        }
      }
    });
  }, [刷新, 设框]);

  // 叫停：这一轮松手（2026-12-01）
  // 2026-12-11 改：先当场断掉前端这条连接（页面立刻不转圈），再让服务端松手。
  const 叫停 = reactExports.useCallback(async () => {
    中断本轮();
    通知状态('叫停了，这一轮停在这儿');
    try {
      await fetch(接口('/stop'), {
        method: 'POST'
      });
    } catch (e) {
      通知状态('叫停没发出去：' + (e?.message ?? e));
    }
  }, [通知状态]);

  // Esc 停（2026-12-13 M5）：没弹框、不在专注模式时，Esc = 叫停
  reactExports.useEffect(() => {
    const 按 = e => {
      if (e.key !== 'Escape') return;
      if (专注 >= 1) return; // 专注模式自己的 Esc 管退出
      if (有框) return; // 弹框自己的 Esc 管关
      if (忙) 叫停();
    };
    window.addEventListener('keydown', 按);
    return () => window.removeEventListener('keydown', 按);
  }, [忙, 有框, 专注, 叫停]);

  // 耳朵：按住说话，松手转成字塞进输入框（2026-12-01）
  const [在听, 设在听] = reactExports.useState(false);
  const 录音器 = reactExports.useRef(null);
  const 录块们 = reactExports.useRef([]);
  const 开始听 = reactExports.useCallback(async () => {
    try {
      // 开口即打断：正在念的先闭嘴
      停播放();
      const 流 = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      const 机 = new MediaRecorder(流, {
        mimeType: "audio/webm"
      });
      录块们.current = [];
      机.ondataavailable = e => {
        if (e.data && e.data.size > 0) 录块们.current.push(e.data);
      };
      机.onstop = async () => {
        流.getTracks().forEach(t2 => t2.stop());
        const 音 = new Blob(录块们.current, {
          type: "audio/webm"
        });
        if (音.size < 1000) {
          通知状态("没录到什么");
          return;
        }
        通知状态("在听");
        try {
          const r = await fetch(接口('/listen'), {
            method: 'POST',
            headers: {
              'content-type': 'audio/webm'
            },
            body: 音
          });
          const d = await r.json();
          if (!d.ok) {
            通知状态("没听清：" + (d.错误 ?? ""));
            return;
          }
          const 文 = String(d.文本 ?? "").trim();
          if (文 === "") {
            通知状态("没听出字");
            return;
          }
          设输入(旧 => 旧.trim() === "" ? 文 : 旧 + 文);
          通知状态("");
        } catch (e) {
          通知状态("转写失败：" + e.message);
        }
      };
      录音器.current = 机;
      机.start();
      设在听(true);
      通知状态("在听，说完再点一下");
    } catch (e) {
      通知状态("开不了麦克风：" + e.message);
    }
  }, [通知状态, 设输入]);
  const 停下听 = reactExports.useCallback(() => {
    try {
      录音器.current?.stop();
    } catch (e) {
      静默(e, '部件-对话');
    }
    录音器.current = null;
    设在听(false);
  }, []);
  const 发 = use发送({
    改末条,
    滚到底,
    条们,
    设条们,
    忙,
    设忙,
    输入,
    设输入,
    图片们,
    设图片们,
    文件们,
    设文件们,
    通知状态,
    刷新,
    自动念,
    排队念,
    切句,
    设用量,
    设框,
    设提醒,
    设压缩态,
    干活档,
    目标档,
    设检查点询问
  });
  // 重发（2026-12-13 M5）：错误卡、起手句要「原样再发一次」，走一个稳定壳指向最新的 发，
  // 否则把会变的 发 直接传下去，消息列表的 memo 就废了。
  const 发Ref = reactExports.useRef(发);
  reactExports.useEffect(() => {
    发Ref.current = 发;
  }, [发]);
  const 重发 = reactExports.useCallback(文 => {
    发Ref.current(文);
  }, []);
  // 手动收也走两拍（2026-12-27）：挂账 → 摘要机候选 → 主脑审稿 → 定稿；盯到收手结束再刷待压状态。
  const [收着, 设收着] = reactExports.useState(false);
  const 收一段 = reactExports.useCallback(async () => {
    if (收着) return;
    设收着(true);
    try {
      const r = await fetch(接口('/compact'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: '{}'
      });
      const d = await r.json();
      if (!d.ok) {
        window.alert(d.错误 ?? '没收到');
        return;
      }
      if (d.开始 === false) {
        window.alert(d.说明 ?? '现在收不了');
        await 刷新();
        return;
      }
      清提醒();
      let 收完 = false;
      for (let i = 0; i < 120; i += 1) {
        await new Promise(ok => setTimeout(ok, i === 0 ? 200 : 500));
        try {
          const s = await fetch(接口('/compact/status'));
          const st = await s.json();
          if (设压缩态) 设压缩态(st?.压缩态 ?? null);
          if (st?.在收 === false) {
            收完 = true;
            break;
          }
        } catch (e) {
          静默(e, '对话');
        }
      }
      await 刷新();
      if (!收完) 通知状态?.('收段还在跑，稍后刷新看结果');
    } catch (e) {
      window.alert('收不动：' + e.message);
    } finally {
      设收着(false);
    }
  }, [收着, 清提醒, 刷新, 设压缩态, 通知状态]);
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [/*#__PURE__*/jsxRuntimeExports.jsx(检查点条, {
      表: 检查点表,
      去检查点: 开检查点,
      会话号: 当前号,
      通知: 通知状态
    }), 压缩态 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "compactbar",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: (() => {
          const 段 = `seq ${压缩态.起}–${压缩态.止}（${压缩态.条数} 条，约 ${压缩态.token >= 1000 ? Math.round((压缩态.token || 0) / 1000) + 'k' : 压缩态.token || 0} token）`;
          if (压缩态.阶段 === '弃稿终态') return `待压 ${段}：主脑两次弃稿，原文保留，需要人工处理。`;
          if (压缩态.阶段 === '已定稿' || 压缩态.摘要稿) {
            const 定稿谁 = 压缩态.写者 === '主脑' ? '主脑改稿' : 压缩态.审者 === '兜底' ? '主脑审稿无效，摘要机转述兜底' : '摘要机写稿、主脑已收';
            return `待压 ${段}：${定稿谁}（${压缩态.稿字} 字），下一轮开头过账替换。`;
          }
          if (压缩态.阶段 === '待主脑审') return `待压 ${段}：摘要机候选已写（${压缩态.稿字} 字），等主脑审。`;
          return `待压 ${段}：等着摘要机写候选。`;
        })()
      })
    }), 提醒 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "nudge",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        children: ["表层估到 ", (提醒.估 / 10000).toFixed(1), " 万 token，过了软线（", (提醒.软线 / 10000).toFixed(0), " 万）。硬线在 ", (提醒.硬线 / 10000).toFixed(0), " 万。"]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "nudgeb",
        disabled: 收着,
        onClick: 收一段,
        children: 收着 ? '收着…' : '收一段'
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "workspace",
      children: [工作台开 ? null : /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "panelbtn",
        onClick: 开工作台,
        title: "打开右侧工作台",
        children: "文件"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "stream",
        onScroll: 滚动时,
        style: {
          visibility: 就绪 ? 'visible' : 'hidden'
        },
        children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "msgcol",
          children: [条们.length === 0 && !忙 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "starts",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "starts-hi",
              children: "今天还没说话，想聊点什么？"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "starts-row",
              children: ['今天想弄点什么？', '把最近在忙的事理一理', '帮我记一件小事'].map(句 => /*#__PURE__*/jsxRuntimeExports.jsx("button", {
                className: "startchip",
                onClick: () => 发(句),
                children: 句
              }, 句))
            })]
          }), 条们.length === 0 && 忙 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "row",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "who",
              children: "长命"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "bubble you",
              children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
                className: "md",
                dangerouslySetInnerHTML: 渲染('（在想……）')
              })
            })]
          }), 条们.length > 显示条数 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            style: {
              textAlign: "center",
              padding: "8px 0"
            },
            children: /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
              className: "iconbtn",
              onClick: 扩窗,
              children: ["还有 ", 条们.length - 显示条数, " 条更早的（往上滚也行）"]
            })
          }), 条们.slice(-显示条数).map((条, i, 列) => {
            // 最近六条永远展开；再往前的长条折成一行，点开才渲染（2026-12-02 照 DSH）
            const 旧 = i < 列.length - 6;
            const 长 = (条.parts ?? []).length >= 4 || (条.parts ?? []).some(p => p.type === 'text' && String(p.text ?? '').length > 400);
            return /*#__PURE__*/jsxRuntimeExports.jsxs(reactExports.Fragment, {
              children: [旧 && 长 ? /*#__PURE__*/jsxRuntimeExports.jsx(折叠条, {
                条: 条,
                删: 删条,
                改: 改条,
                开预览: 开预览,
                开审查: 开审查,
                重发: 重发
              }) : /*#__PURE__*/jsxRuntimeExports.jsx(一条, {
                条: 条,
                删: 删条,
                改: 改条,
                开预览: 开预览,
                开审查: 开审查,
                重发: 重发
              }), 条.role === 'me' && 条.seq !== undefined && /*#__PURE__*/jsxRuntimeExports.jsx(消息检查点条, {
                表: 检查点表,
                锚seq: 条.seq,
                去检查点: 开检查点,
                会话号: 当前号,
                通知: 通知状态
              })]
            }, 条.id);
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            ref: 底
          })]
        })
      }), 专注 < 1 && 工作台开 && /*#__PURE__*/jsxRuntimeExports.jsx(工作台, {
        态: 工作台态,
        设态: 设工作台态,
        宽: 工作台宽,
        设宽: 设工作台宽,
        开预览: 开预览,
        开审查: 开审查,
        交付们: 本轮交付们,
        关: 关工作台
      })]
    }), 拖 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "dropmask",
      children: "松手就放进来"
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "inputdock",
      children: [待审们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "appovl",
        children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "appovlin",
          children: 待审们.map(p => p.type === 'ask' ? /*#__PURE__*/jsxRuntimeExports.jsx(提问卡, {
            件: p,
            设答: 设审批态,
            通知: 通知状态
          }, String(p.id)) : /*#__PURE__*/jsxRuntimeExports.jsx(审批卡, {
            件: p,
            设答: 设审批态,
            通知: 通知状态
          }, String(p.id)))
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx(输入区, {
        文件们: 文件们,
        设文件们: 设文件们,
        图片们: 图片们,
        设图片们: 设图片们,
        输入: 输入,
        设输入: 设输入,
        粘贴进来: 粘贴进来,
        拖进来: 拖进来,
        预览附件: 预览附件,
        专注: 专注,
        改专注: 改专注,
        在听: 在听,
        停下听: 停下听,
        开始听: 开始听,
        忙: 忙,
        叫停: 叫停,
        发: 发,
        用量: 用量,
        自动念: 自动念,
        设自动念: 设自动念,
        干活档: 干活档,
        设干活档: 设干活档,
        目标档: 目标档,
        设目标档: 设目标档
      })]
    })]
  });
}function 内核页() {
  const {
    数据: 数,
    错
  } = 用数据('内核', '/kernel', {
    保鲜: 5000
  });
  if (数 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sinner",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "empty",
        children: 错 ? '读不到内核状态' : '在读……'
      })
    })
  });
  if (数.ok !== true) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sinner",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "empty",
        children: "读不到内核状态"
      })
    })
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
        className: "pagetitle",
        children: "核心根服务器"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(余额条, {}), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "今日花费"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "自留地的唯一限制"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "已花"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v num",
            children: [Number(数.花费?.已花 ?? 0).toFixed(2), " 元"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "上限"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v num",
            children: [数.花费?.上限 ?? 8, " 元"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "还剩"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v num",
            children: [Number(数.花费?.剩 ?? 0).toFixed(2), " 元"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shint",
          children: "估价，不是账单；单价写在代码里，可以改。"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "根上挂着的服务"
          })
        }), (数.服务们 ?? []).map(x => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "sitem",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "sitem-h",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 'dot' + (x.活着 ? ' on' : '')
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "code",
              children: x.名
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "t",
              children: x.短
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "sp"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 't ' + (x.活着 ? 'ok' : 'err'),
              children: x.活着 ? '在' : '缺'
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "sitem-d",
            children: x.说明
          })]
        }, x.名))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "最近一轮注了什么"
          })
        }), (数.注入们 ?? []).length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "还没跑过一轮，或者这一轮什么都没注"
        }) : (数.注入们 ?? []).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            style: {
              width: 'auto'
            },
            children: x.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp",
            style: {
              flex: 1
            }
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v mute num",
            children: [x.字, " 字"]
          })]
        }, i))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "阈值"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "只读；要改，说一声我改"
          })]
        }), Object.entries(数.阈值 ?? {}).map(([k, v]) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: k
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp",
            style: {
              flex: 1
            }
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v num",
            children: Number(v).toLocaleString()
          })]
        }, k))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "工具"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "shead-n",
            children: [(数.工具们 ?? []).length, " 个"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: (数.工具们 ?? []).join('、')
        })]
      })]
    })
  });
}
function 余额条() {
  const {
    数据: 额,
    错,
    重取
  } = 用数据('余额', '/balance', {
    保鲜: 30000
  });
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "sblock",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "shead",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "shead-t",
        children: "账户余额"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sp"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        className: "linkbtn",
        onClick: 重取,
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(RefreshCw, {
          size: 15
        }), "刷新"]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("a", {
        className: "linkbtn",
        href: 额?.充值页 ?? "https://platform.deepseek.com/top_up",
        target: "_blank",
        rel: "noreferrer",
        children: "去充值 ↗"
      })]
    }), 额 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: 'sdesc' + (错 ? ' err' : ''),
      children: 错 ? '查不到' : '在查……'
    }) : 额.ok ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sbig",
        children: ["¥", Number(额.余额).toFixed(2)]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sbig-lab",
        children: ["充值 ", Number(额.充值).toFixed(2), " · 赠送 ", Number(额.赠送).toFixed(2), " · ", 额.能用 ? '账号可用' : '账号不可用']
      })]
    }) : /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc err",
      children: 额.说明 ?? "查不到"
    })]
  });
}function 插件页({
  设框
}) {
  const {
    数据: 沙箱
  } = 用数据('沙箱', '/sandbox', {
    保鲜: 3000
  });
  const {
    数据: 内核
  } = 用数据('内核', '/kernel', {
    保鲜: 5000
  });
  const {
    数据: 清单,
    重取: 拉界面
  } = 用数据('界面插件清单', '/ui-plugin/清单.json');
  const {
    数据: 插件态,
    错: 插件错,
    重取: 刷
  } = 用数据('宿主服务', '/plugins', {
    保鲜: 5000
  });
  const {
    数据: 档态
  } = 用数据('插件档位', '/plugin-tier', {
    保鲜: 3000
  });
  const {
    数据: 准备
  } = 用数据('机器准备', '/setup', {
    保鲜: 10000
  });
  const 插件档 = 档态?.档位 ?? null;
  const 快照 = 档态?.快照 ?? null;
  const 宿主插件们 = Array.isArray(内核?.插件们) ? 内核.插件们 : [];
  const 界面插件们 = Array.isArray(清单) ? 清单 : [];
  const 服务们 = 插件态?.服务们 ?? [];
  const 能力们 = 插件态?.能力们 ?? [];
  const [话, 设话] = reactExports.useState("");
  const 拨界面插件 = async 名 => {
    try {
      await fetch(接口('/ui-plugin/toggle'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名
        })
      });
      await 拉界面();
    } catch (e) {
      设框?.({
        标题: '没切成',
        说明: String(e?.message ?? e)
      });
    }
  };
  const 拨 = async (名, 开) => {
    try {
      const r = await fetch(接口('/plugins/toggle'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名,
          开
        })
      });
      const d = await r.json();
      if (!d.ok) {
        设话(d.错误 ?? "没切成");
        return;
      }
      设话("");
      await 刷();
    } catch (e) {
      设话("没切成：" + e.message);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
        className: "pagetitle",
        children: "插件"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "这台机器现在什么样"
          })
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "沙箱"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'srow-v ' + (沙箱?.开 ? 'ok' : 'mute'),
            children: 沙箱 === null ? '读不到' : 沙箱.开 ? '开着 · ' + (沙箱.模式 ?? '') : '关着'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "外来代码档位"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'srow-v ' + (插件档 === '放行' || 插件档 === '混合' ? 'warn' : 插件档 ? 'ok' : 'mute'),
            children: 插件档 ?? '没有外来插件'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "这台机器"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'srow-v ' + (准备?.齐 ? 'ok' : 'warn'),
            children: 准备 === null ? '读不到' : 准备.齐 ? '准备好了' : '还差 ' + (准备.缺们 ?? []).length + ' 件'
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "沙箱"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "跑命令走它：写只许下面这些地方，别处拒绝"
          })]
        }), 沙箱 === null && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（读不到）"
        }), 沙箱 !== null && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "状态"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 'srow-v ' + (沙箱.开 ? 'ok' : 'dim'),
              children: 沙箱.开 ? '开着' : '关着'
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "模式"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v",
              children: 沙箱.模式
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "档位"
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: 'srow-v ' + (沙箱.档位?.档 === '沙箱' ? 'ok' : 'warn'),
              children: [沙箱.档位?.档 ?? '未知', 沙箱.档位?.原因 ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                className: "srow-v dim",
                children: ["（", 沙箱.档位.原因, "）"]
              }) : null]
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "工作区"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v code",
              children: 沙箱.工作区
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "额外可写"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v",
              children: (沙箱.额外根 ?? []).join('、') || '（无）'
            })]
          }), (沙箱.审计 ?? []).length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "shint",
            children: "还没有审计记录"
          }), (沙箱.审计 ?? []).map((a, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "smono",
            children: [a.本地 ?? String(a.时间 ?? '').slice(11, 19), " ", a.放宽 ? '放宽·' : '', a.模式, " 退出", a.退出码, " ", a.耗时毫秒, "ms · ", String(a.命令 ?? '').slice(0, 40)]
          }, i))]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "外来代码档位"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "自动退档链：容器 → 受限令牌；放行档要人工指定，两档都不行就不加载"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          style: {
            marginBottom: 'var(--sp-2)'
          },
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sdesc",
            children: "这三档在这台机器上能不能用"
          })
        }), 快照?.探测中 === true && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "正在探…（几秒后自己刷新）"
        }), (快照?.探们 ?? []).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-k",
            children: [x.可用 ? '✓' : '✗', " ", x.档]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v dim",
            children: x.原因
          })]
        }, i)), 插件档 === null && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shint",
          children: ["链已挂着，但现在没有外来插件，所以还没有档位。", /*#__PURE__*/jsxRuntimeExports.jsx("br", {}), "外来插件一挂上，这里就写它跑在哪一档、为什么退到那一档。"]
        }), 插件档 !== null && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "当前档位"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v code",
              children: 插件档.档位
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "外来插件"
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: "srow-v num",
              children: [插件档.插件数 ?? 0, " 个"]
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "sdesc",
            children: 插件档.原因 || '（没写原因）'
          }), (插件档.走过 ?? []).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "smono",
            children: [x.档, " → ", x.结果, x.原因 ? `（${x.原因}）` : '']
          }, i))]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "这台机器准备好了吗"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "外来插件要安全地跑，得先做一次管理员引导"
          })]
        }), 准备 === null && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（读不到）"
        }), 准备 !== null && /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "状态"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 'srow-v ' + (准备.齐 ? 'ok' : 'warn'),
              children: 准备.齐 ? '齐了' : '还差 ' + (准备.缺们 ?? []).length + ' 件'
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-k",
              children: "当前进程"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v",
              children: 准备.管理员 ? '是管理员' : '不是管理员'
            })]
          }), (准备.件们 ?? []).map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: "srow-k",
              children: [x.好 ? '✓' : '✗', " ", x.名]
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "srow-v dim",
              children: x.详情
            })]
          }, i)), 准备.怎么修 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "sdesc warn",
            children: 准备.怎么修
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "内核服务"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "直接 import，焊死在根上，坏了影响这一轮"
          })]
        }), 服务们.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（读不到）"
        }), 服务们.map(s => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'dot' + (s.好了 ? ' on' : '')
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v code",
            children: s.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp",
            style: {
              flex: 1
            }
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'srow-v ' + (s.好了 ? 'ok' : 'warn'),
            children: s.好了 ? '在' : s.错误 ?? '没起来'
          })]
        }, s.名))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "宿主插件"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "挂 Cordis，单挂单卸；挂了只丢这一样"
          })]
        }), (宿主插件们 ?? []).length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（没有挂宿主插件）"
        }), (宿主插件们 ?? []).map(x => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "sitem",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "sitem-h",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "code",
              children: x.名
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "sp"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: 't ' + (x.未启用 === true ? '' : x.来源 === 'self' ? 'ok' : 'err'),
              children: x.未启用 === true ? '默认关·没开' : x.来源 === 'self' ? '已挂（自己的）' : '已挂（外来的）'
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "sitem-d",
            children: [x.未启用 === true ? '默认关：' + (x.怎么开 ?? '要开就在插件目录里放一个 本地配置.json') : x.来源 === 'self' ? '自己的' : x.来源 === 'external' ? '外来的' : '没登记来源', x.未启用 === true ? '' : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
              children: [' · ', x.隔离 ?? (x.来源 === 'self' ? '主进程' : '独立进程'), (x.能力 ?? []).length > 0 ? ' · 能 ' + x.能力.join('、') : '']
            })]
          })]
        }, x.名))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "界面插件"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "浏览器侧，按清单加载；关掉就没了"
          })]
        }), (界面插件们 ?? []).length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（还没有登记界面插件）"
        }), (界面插件们 ?? []).map(x => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v code",
            style: {
              width: 132,
              flex: 'none'
            },
            children: x.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v dim",
            children: x.说明 ?? x.文件
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp",
            style: {
              flex: 1
            }
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: 'stoggle' + (x.启用 ? ' on' : ''),
            onClick: () => 拨界面插件(x.名, !x.启用),
            children: x.启用 ? '开' : '关'
          })]
        }, x.名))]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "内置能力"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "直接 import 进内核，可开关"
          })]
        }), 能力们.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: "（还没有登记的）"
        }), 能力们.map(c => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-v code",
            style: {
              width: 132,
              flex: 'none'
            },
            children: c.名
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v dim",
            children: [c.说明, c.出错 > 0 && /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              className: "srow-v warn",
              children: ["\u3000出错 ", c.出错, " 次，最后：", String(c.最后错 ?? "").slice(0, 40)]
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp",
            style: {
              flex: 1
            }
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: 'stoggle' + (c.开 ? ' on' : ''),
            onClick: () => 拨(c.名, !c.开),
            children: c.开 ? '开' : '关'
          })]
        }, c.名))]
      }), (话 !== "" || 插件态?.ok === false || 插件错) && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sblock",
        children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc warn",
          children: 话 !== "" ? 话 : 插件态?.ok === false ? 插件态.错误 ?? "读不到" : "读不到：" + String(插件错?.message ?? 插件错)
        })
      })]
    })
  });
}// 记忆页按定调稿重画（2026-12-13）。
//
// 定调稿的原话：「现在主次反了——检索框占第一屏，六张数字卡占一屏，星图是占位。
// 22 条时间线才是真内容。」
//
// 新结构（照定调稿）：
//   记忆                    [检索框在页头右侧角落]
//   ─────────────────────────────────────
//   311   392   22   240   2871   8974     ← 六个数横排一行，上下发丝线
//   判断  关系史 时间线 归档 表层 账本
//   ─────────────────────────────────────
//   12-11  你在 16:45 教我一句：……
//          [三级记忆] [读源码] [生分]
//   12-10  你说我是档案柜……
//
// 交互逻辑照旧：点数字开抽屉、点时间线那行展开全文、检索搜完替换主轴。
function 高亮(文, 问) {
  const s = String(文 ?? '');
  const q = String(问 ?? '').trim();
  if (q === '' || q.length < 1) return s;
  const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  return s.split(re).map((块, k) => k % 2 === 1 ? /*#__PURE__*/jsxRuntimeExports.jsx("mark", {
    className: "memhi",
    children: 块
  }, k) : 块);
}

// 日期只留 MM-DD：时间线按日期倒排，左边一列短的最好认。
function 短日(日期) {
  const s = String(日期 ?? '');
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[2] + '-' + m[3] : s.slice(0, 10);
}

// 记忆页的右侧抽屉（复用文件预览那种滑出感）
function 抽屉({
  标题,
  关,
  children
}) {
  reactExports.useEffect(() => {
    const 按 = e => {
      if (e.key === 'Escape') 关();
    };
    window.addEventListener('keydown', 按);
    return () => window.removeEventListener('keydown', 按);
  }, [关]);
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "memdrawer-mask",
    onMouseDown: e => {
      if (e.target === e.currentTarget) 关();
    },
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "memdrawer",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "memdrawer-head",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "memdrawer-title",
          children: 标题
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "iconbtn",
          onClick: 关,
          children: "关"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "memdrawer-body",
        children: children
      })]
    })
  });
}

// 抽屉里的一张条：徽 + 正文 + 尾巴。
function 抽屉条({
  徽,
  文,
  尾
}) {
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "memrow",
    children: [徽 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "membadge",
      children: 徽
    }) : null, /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "memtext",
      children: 文
    }), 尾 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "memtail",
      children: 尾
    }) : null]
  });
}
function 时间线条() {
  const [条们, 设条们] = reactExports.useState(null);
  const [错, 设错] = reactExports.useState('');
  reactExports.useEffect(() => {
    fetch(接口('/memory/timeline')).then(r => r.json()).then(d => {
      if (d.ok) 设条们(d.条 ?? []);else 设错(d.错误 ?? '读不到');
    }).catch(e => 设错(String(e?.message ?? e)));
  }, []);
  if (错 !== '') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "note err",
    children: 错
  });
  if (条们 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "正在读……"
  });
  if (条们.length === 0) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "还没有时间线。"
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "memlist",
    children: 条们.map((e, i) => /*#__PURE__*/jsxRuntimeExports.jsx(抽屉条, {
      徽: e.date ?? '',
      文: e.we ?? '',
      尾: e.feel ? '当时：' + e.feel : ''
    }, i))
  });
}
function 判断库条() {
  const [条们, 设条们] = reactExports.useState(null);
  const [错, 设错] = reactExports.useState('');
  reactExports.useEffect(() => {
    fetch(接口('/persona/judgments?n=100')).then(r => r.json()).then(d => {
      if (d.ok) 设条们(d.条 ?? []);else 设错(d.错误 ?? '读不到');
    }).catch(e => 设错(String(e?.message ?? e)));
  }, []);
  if (错 !== '') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "note err",
    children: 错
  });
  if (条们 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "正在读……"
  });
  if (条们.length === 0) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "还没有判断。"
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "memlist",
    children: 条们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsx(抽屉条, {
      徽: x.kind ?? '判断',
      文: x.content,
      尾: x.quote ? '「' + x.quote + '」' : ''
    }, i))
  });
}
function 关系史条() {
  const [条们, 设条们] = reactExports.useState(null);
  const [错, 设错] = reactExports.useState('');
  reactExports.useEffect(() => {
    fetch(接口('/persona/relations?n=100')).then(r => r.json()).then(d => {
      if (d.ok) 设条们(d.条 ?? []);else 设错(d.错误 ?? '读不到');
    }).catch(e => 设错(String(e?.message ?? e)));
  }, []);
  if (错 !== '') return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "note err",
    children: 错
  });
  if (条们 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "正在读……"
  });
  if (条们.length === 0) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "empty",
    children: "还没有记录。"
  });
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "memlist",
    children: 条们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsx(抽屉条, {
      徽: x.mood ?? '关系',
      文: x.event,
      尾: x.quote ? '「' + x.quote + '」' : ''
    }, i))
  });
}
function 记忆() {
  const [数, 设数] = reactExports.useState(null);
  const [错, 设错] = reactExports.useState('');
  const [问, 设问] = reactExports.useState('');
  const [结果, 设结果] = reactExports.useState(null);
  const [搜中, 设搜中] = reactExports.useState(false);
  const [搜错, 设搜错] = reactExports.useState('');
  const [开条, 设开条] = reactExports.useState(-1);
  const [当前抽屉, 设当前抽屉] = reactExports.useState(null);
  const [时间线, 设时间线] = reactExports.useState(null);
  const 拉 = reactExports.useCallback(async () => {
    try {
      const r = await fetch(接口('/stats'));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      设数(await r.json());
      设错('');
    } catch (e) {
      设错(String(e.message ?? e));
    }
  }, []);

  // 时间线是主轴，一进来就读。
  const 读时间线 = reactExports.useCallback(async () => {
    try {
      const r = await fetch(接口('/memory/timeline'));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      设时间线(d.ok ? d.条 ?? [] : []);
    } catch (e) {
      设时间线([]);
    }
  }, []);
  reactExports.useEffect(() => {
    拉();
    读时间线();
  }, [拉, 读时间线]);
  const 搜 = async 覆盖 => {
    const q = String(问).trim();
    if (q === '' || 搜中) return;
    设问(q);
    设搜中(true);
    设搜错('');
    设开条(-1);
    try {
      const r = await fetch(接口('/memory/search?q=' + encodeURIComponent(q)));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      设结果(await r.json());
    } catch (e) {
      设搜错(String(e.message ?? e));
    } finally {
      设搜中(false);
    }
  };
  const 清空 = () => {
    设结果(null);
    设问('');
    设开条(-1);
    设搜错('');
  };

  // 数字行：六个数横排一行。定调稿里是这样一条。
  const 牌们 = [['判断', 数?.判断, '判断', true], ['关系史', 数?.关系史, '关系史', true], ['时间线', 数?.时间线, null, false], ['归档文件', 数?.归档, null, false], ['表层', 数?.表层, null, false], ['账本', 数?.账本, null, false]];
  const 在搜 = 结果 !== null && 结果.ok === true;
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "page mempage",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "meminner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "memhead",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
          className: "pagetitle",
          children: "记忆"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "sp"
        }), 搜中 && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "memsearching",
          children: "正在扫全部记忆，得等一会儿"
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "memsearch",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(Search, {
            size: 15,
            className: "memsearch-ico"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
            className: "memsearch-in",
            placeholder: "搜一句以前说过的话",
            value: 问,
            onChange: e => 设问(e.target.value),
            onKeyDown: e => {
              if (e.key === 'Enter') 搜();
            }
          }), 问 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "memsearch-go",
            onClick: () => 搜(),
            disabled: 搜中,
            children: 搜中 ? '扫中…' : '搜'
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "numrow",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "numrow-lab",
          children: "家底"
        }), 牌们.map(([标, 值, 抽屉名, 可点]) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: 'numcell' + (可点 ? ' click' : ''),
          onClick: 可点 ? () => 设当前抽屉(抽屉名) : undefined,
          title: 可点 ? '点开看全部' : undefined,
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "numbig num",
            children: 值 ?? '—'
          }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "numlab",
            children: 标
          })]
        }, 标))]
      }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "note err",
        children: ["读不到家底：", 错]
      }), 搜错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "note err",
        children: ["搜不到：", 搜错]
      }), 结果 !== null && 结果.ok !== true && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "note err",
        children: 结果.说明 ?? '搜不到'
      }), 在搜 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "tl",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "tlhead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            children: ["扫了 ", 结果.扫了 ?? 0, " 条，命中 ", (结果.命中 ?? []).length]
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: 清空,
            children: "清空，回到时间线"
          })]
        }), (结果.命中 ?? []).length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: "没有对上的话。"
        }), (结果.命中 ?? []).map((h, i) => {
          const 文 = String(h.文 ?? '');
          const 长 = 文.length > 160;
          const 展 = 开条 === i;
          return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: 'tlrow' + (展 ? ' open' : ''),
            onClick: () => 设开条(展 ? -1 : i),
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "tlrow-day num",
              children: 短日(h.天)
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: "tlrow-body",
              children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "tlrow-txt",
                children: [展 ? 高亮(文, 问) : 高亮(文.slice(0, 160), 问), 长 && !展 ? '…' : '']
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "tlrow-meta",
                children: [h.角色 ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  className: "chip",
                  children: h.角色
                }) : null, h.出处 ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  className: "chip",
                  children: String(h.出处).split(/[\\/]/).pop()
                }) : null]
              })]
            })]
          }, i);
        })]
      }) : /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "tl",
        children: [时间线 === null && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: "正在读……"
        }), 时间线 !== null && 时间线.length === 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: "还没有时间线。"
        }), (时间线 ?? []).map((e, i) => {
          const 展 = 开条 === i;
          const 题 = String(e.title ?? '').trim();
          const 词 = Array.isArray(e.topics) ? e.topics : [];
          // 跨天的那一段：日期底下补一句「→哪天」，免得看岔了。
          // 只在跨了多天（≥2 天）时才标：每天最后一块压到凌晨是常事，标了反而吵。
          const 跨到 = String(e.dateTo ?? '') !== '' && String(e.dateTo) !== String(e.date) ? String(e.dateTo) : '';
          const 跨差 = 跨到 === '' ? 0 : Math.round((Date.parse(跨到) - Date.parse(String(e.date))) / 86400000);
          const 标跨 = 跨差 >= 2 ? 跨到 : '';
          return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: 'tlrow' + (展 ? ' open' : ''),
            onClick: () => 设开条(展 ? -1 : i),
            children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: "tlrow-day num",
              children: [短日(e.date), 标跨 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                className: "cross",
                children: ["→", 短日(标跨)]
              }) : null]
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
              className: "tlrow-body",
              children: [题 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
                className: "tlrow-title",
                children: 题
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "tlrow-txt",
                children: [展 ? String(e.we ?? '') : String(e.we ?? '').slice(0, 160), !展 && String(e.we ?? '').length > 160 ? '…' : '']
              }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "tlrow-meta",
                children: [词.slice(0, 6).map((t, j) => /*#__PURE__*/jsxRuntimeExports.jsx("span", {
                  className: "chip",
                  children: String(t)
                }, j)), 展 && e.from ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
                  className: "chip",
                  children: [String(e.from), "—", String(e.to ?? '')]
                }) : null]
              }), 展 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
                className: "tlrow-detail",
                children: [e.what ? /*#__PURE__*/jsxRuntimeExports.jsx("p", {
                  children: String(e.what)
                }) : null, e.feel ? /*#__PURE__*/jsxRuntimeExports.jsxs("p", {
                  className: "tlrow-feel",
                  children: ["当时：", String(e.feel)]
                }) : null]
              })]
            })]
          }, i);
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "memfoot",
        children: /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          className: "linkbtn",
          onClick: () => {
            拉();
            读时间线();
          },
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(RefreshCw, {
            size: 15
          }), "重读"]
        })
      })]
    }), 当前抽屉 !== null && /*#__PURE__*/reactDomExports.createPortal(/*#__PURE__*/jsxRuntimeExports.jsxs(抽屉, {
      标题: 当前抽屉,
      关: () => 设当前抽屉(null),
      children: [当前抽屉 === '时间线' && /*#__PURE__*/jsxRuntimeExports.jsx(时间线条, {}), 当前抽屉 === '判断' && /*#__PURE__*/jsxRuntimeExports.jsx(判断库条, {}), 当前抽屉 === '关系史' && /*#__PURE__*/jsxRuntimeExports.jsx(关系史条, {})]
    }), document.body)]
  });
}function 人格页({
  设框
}) {
  const [数, 设数] = reactExports.useState(null);
  const [稿, 设稿] = reactExports.useState("");
  const 拉 = reactExports.useCallback(async () => {
    try {
      const d = await (await fetch(接口("/persona"))).json();
      设数(d);
      设稿(d?.宪法?.文本 ?? "");
    } catch {
      设数({
        ok: false
      });
    }
  }, []);
  reactExports.useEffect(() => {
    拉();
  }, [拉]);
  if (数 === null) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sinner",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "empty",
        children: "在读……"
      })
    })
  });
  if (数.ok !== true) return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sinner",
      children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "empty",
        children: "读不到人格档"
      })
    })
  });
  const 改了 = 稿 !== (数.宪法?.文本 ?? "");
  const 存 = () => {
    设框({
      标题: "改宪法？",
      说明: `这是硬闸，改完下一轮就生效。保存前会自动备份一份旧的。这一版 ${稿.length} 字，原来 ${(数.宪法?.文本 ?? "").length} 字。`,
      确定: "保存",
      动作: async () => {
        try {
          const r = await fetch(接口("/persona/constitution"), {
            method: "POST",
            headers: {
              "content-type": "application/json"
            },
            body: JSON.stringify({
              文本: 稿
            })
          });
          const d = await r.json();
          if (!d.ok) {
            设框({
              标题: "没存上",
              说明: d.错误 ?? ""
            });
            return;
          }
          设框({
            标题: "存好了",
            说明: `备份在 ${String(d.备份 ?? "").split("\\").pop() || "（原来没有文件）"}`
          });
          await 拉();
        } catch (e) {
          设框({
            标题: "没存上",
            说明: e.message
          });
        }
      }
    });
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
        className: "pagetitle",
        children: "人格"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "宪法 · 硬闸"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: "只有你能改"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: 'shead-n' + (改了 ? ' warn' : ''),
            children: 改了 ? '改过了，还没存' : `${稿.length} 字`
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: 存,
            disabled: !改了,
            children: "保存"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: () => 设稿(数.宪法?.文本 ?? ""),
            disabled: !改了,
            children: "撤销"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
          className: "sarea",
          style: {
            minHeight: 260
          },
          value: 稿,
          onChange: e => 设稿(e.target.value)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shint",
          children: "存之前会自动备份一份带时间戳的旧的。"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx(可改块, {
        标: "我",
        名: "我.md",
        项: 数.我,
        说明: "第一人称写自己。随压蒸已关，手改不会被覆盖。"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(可改块, {
        标: "相处",
        名: "相处.md",
        项: 数.相处,
        说明: "称呼、怎么说话、回答底线。"
      }), /*#__PURE__*/jsxRuntimeExports.jsx(可改块, {
        标: "签名",
        名: "签名.txt",
        项: 数.签名,
        说明: "短，一两百字，每次开场挂在最后。"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "关系卡"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-n",
            children: 数.关系?.在 ? `${数.关系.字} 字` : '没有这份'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          style: {
            whiteSpace: 'pre-wrap',
            maxHeight: 200,
            overflow: 'auto'
          },
          children: 数.关系?.在 ? String(数.关系.文本 ?? "").slice(0, 1200) : '（空）'
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shead",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: "库"
          })
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "判断"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v num",
            children: [数.判断条数, " 条"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "srow-k",
            children: "关系史"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "srow-v num",
            children: [数.关系条数, " 条"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "shint",
          children: 数.目录
        })]
      })]
    })
  });
}

// ---- 一块能改的小节（我 / 相处 / 签名）----

function 可改块({
  标,
  名,
  项,
  说明
}) {
  const [稿, 设稿] = reactExports.useState(null);
  const [话, 设话] = reactExports.useState("");
  const 原 = 项?.文本 ?? "";
  const 现在 = 稿 === null ? 原 : 稿;
  const 改了 = 现在 !== 原;
  const 存 = async () => {
    try {
      const r = await fetch(接口("/persona/save"), {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          名,
          文本: 现在
        })
      });
      const d = await r.json();
      if (!d.ok) {
        设话(d.错误 ?? "没存上");
        return;
      }
      设话("存好了，下一轮生效");
      设稿(null);
    } catch (e) {
      设话("没存上：" + e.message);
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "sblock",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "shead",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "shead-t",
        children: 标
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "sp"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: 'shead-n' + (改了 ? ' warn' : ''),
        children: 改了 ? '改过了，还没存' : `${现在.length} 字`
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "linkbtn",
        onClick: 存,
        disabled: !改了,
        children: "保存"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        className: "linkbtn",
        onClick: () => 设稿(null),
        disabled: !改了,
        children: "撤销"
      })]
    }), /*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
      className: "sarea",
      style: {
        minHeight: 150
      },
      value: 现在,
      onChange: e => 设稿(e.target.value)
    }), 说明 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "shint",
      children: 说明
    }), 话 !== "" && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc",
      style: {
        marginTop: 'var(--sp-2)'
      },
      children: 话
    })]
  });
}// 提示词页（2026-12-22）：蒸法提示词在这里改。
// 定调稿「素面」：块间一条发丝线，块内不画框；动作全是纯文字按钮。
// 改的是这台机器自己那份（存 家\提示词\），代码里的默认是中性版，进版本库。
function 提示词页() {
  const {
    数据: 表,
    错,
    重取
  } = 用数据('提示词表', '/prompts', {
    保鲜: 3000
  });
  const [开着, 设开着] = reactExports.useState('');
  const [草, 设草] = reactExports.useState('');
  const [说, 设说] = reactExports.useState('');
  if (表 === null) {
    return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "page spage",
      children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sinner",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
          className: "pagetitle",
          children: "提示词"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: 错 ? '读不到提示词' : '在读……'
        })]
      })
    });
  }
  const 开 = 项 => {
    设开着(项.名);
    设草(项.当前);
    设说('');
  };
  const 存 = async 名 => {
    try {
      const r = await fetch(接口('/prompts/save'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名,
          文本: 草
        })
      });
      const d = await r.json();
      if (d.ok !== true) throw new Error(d.错误 ?? '没存上');
      设说('存好了。下次蒸馏就用这一份。');
      设开着('');
      重取();
    } catch (e) {
      设说(String(e?.message ?? e));
    }
  };
  const 恢复 = async 名 => {
    try {
      const r = await fetch(接口('/prompts/reset'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名
        })
      });
      const d = await r.json();
      if (d.ok !== true) throw new Error(d.错误 ?? '没恢复成');
      设说('恢复成默认了。');
      设开着('');
      重取();
    } catch (e) {
      设说(String(e?.message ?? e));
    }
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
        className: "pagetitle",
        children: "提示词"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sdesc",
        children: "这些是「怎么蒸」的指令：把旧对话蒸成判断、蒸成关系、蒸成相处卡、蒸成摘要块，全靠它们。 改的是这台机器自己那份，存在下面的目录里，不进版本库；代码里留的是中性版，给别人用。"
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "shint",
        children: ["目录：", 表.目录]
      }), 说 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: 'sdesc' + (说.startsWith('存好了') || 说.startsWith('恢复成') ? ' ok' : ' err'),
        children: 说
      }), (表.提示词们 ?? []).map(项 => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sblock",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "shead-t",
            children: 项.标题
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "shead-n",
            children: [项.有覆盖 ? '自定义' : '默认', " · ", 项.字数, " 字"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: 项.说明
        }), 开着 === 项.名 ? /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
            className: "stextarea",
            value: 草,
            rows: 12,
            onChange: e => 设草(e.target.value)
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "srow",
            style: {
              marginTop: 10
            },
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
              className: "linkbtn",
              onClick: () => 存(项.名),
              children: "存"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "sp"
            }), 项.有覆盖 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
              className: "linkbtn",
              onClick: () => 恢复(项.名),
              children: "恢复默认"
            }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
              className: "linkbtn",
              onClick: () => {
                设开着('');
                设说('');
              },
              children: "收起"
            })]
          })]
        }) : /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "srow",
          style: {
            marginTop: 6
          },
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: () => 开(项),
            children: "改"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), 项.有覆盖 && /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: () => 恢复(项.名),
            children: "恢复默认"
          })]
        })]
      }, 项.名))]
    })
  });
}// 页壳（2026-12-24）：三张新面板共用的骨架。
//
// 为什么抽出来：子智能体 / 项目 / 技能三页各写一遍
// 「page > sinner > pagetitle」和「表===null 就出骨架」，
// 三份一模一样，改一处要改三处——而且早就改漏了：
// 三页都解构了 重取 却一次没用（面板只能开页签时读一次，
// 长命新建的角色、写的技能、推进的项目，页签一直开着就看不到）。
// 抽壳的时候顺手把「重取」接上：想刷新，按一下。
const 页 = /*#__PURE__*/reactExports.memo(function 页({
  名,
  说明 = '',
  错 = '',
  重取 = null,
  表 = null,
  概览 = null,
  children = null
}) {
  if (表 === null) {
    return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "page spage",
      children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "sinner",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
          className: "pagetitle",
          children: 名
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: 错 !== '' ? 错 : '在读……'
        })]
      })
    });
  }
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "page spage",
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "sinner",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "shead",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("h1", {
          className: "pagetitle",
          children: 名
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "sp"
        }), 重取 !== null ? /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          title: "重新读一次盘上的数据",
          onClick: () => {
            try {
              重取();
            } catch (e) {
              静默(e, '页壳');
            }
          },
          children: "重取"
        }) : null]
      }), 说明 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sdesc",
        children: 说明
      }) : null, Array.isArray(概览) && 概览.length > 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sover",
        children: 概览.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "sover-it",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: x.值
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: x.标签
          })]
        }, i))
      }) : null, 错 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "sdesc err",
        children: 错
      }) : null, children]
    })
  });
});// 团队面板（2026-12-24；原名「子智能体」，只读版）
// 顶上是你自己（主脑）：用什么模型、走哪条接口、允许根几个、几件工具。
// 下面每个角色一行：状态、模型/接口、白名单、允许根、施工记录。
//
// 这一页现在能改了（2026-12-24）：冻结 / 启用 / 换模型 / 改名。
// 规矩没破——界面不自己写盘，POST /agent/act 调的是角色管理器同一批方法
// （跟主脑工具同一个单例），成功后宿主往会话账本追加一条「（团队）……」，
// 主脑下一轮看得到：谁、何时、改了什么。
// 不在这里做的事：删角色（主脑要问用户点头）、改权限白名单（那是 authorize_agent 的活）。
//
// 骨架走 页壳.jsx；类名一律 agt- 前缀，样式在 样式-下属.css。
function 团队页() {
  const {
    数据: 表,
    错,
    重取
  } = 用数据('角色表', '/agents', {
    保鲜: 3000
  });
  const {
    数据: 模型表
  } = 用数据('模型表', '/models');
  const [看施工, 设看施工] = reactExports.useState('');
  const [施工表, 设施工表] = reactExports.useState(null);
  const [施工错, 设施工错] = reactExports.useState('');
  // 四只手的界面状态（2026-12-24）：改名的输入框、正在发请求的那个角色、最近一次回话。
  const [在改, 设在改] = reactExports.useState('');
  const [新名, 设新名] = reactExports.useState('');
  const [忙, 设忙] = reactExports.useState('');
  const [话, 设话] = reactExports.useState('');
  const [话错, 设话错] = reactExports.useState(false);

  // 拉某个角色的施工记录
  const 拉施工 = async 名 => {
    if (看施工 === 名) {
      设看施工('');
      设施工表(null);
      设施工错('');
      return;
    }
    设看施工(名);
    设施工表(null);
    设施工错('');
    try {
      const r = await fetch(接口('/agent/log?名=' + encodeURIComponent(名)));
      const d = await r.json();
      if (d.ok !== true) throw new Error(d.错误 ?? '读不到施工记录');
      设施工表(d.记录们 ?? []);
    } catch (e) {
      // 读失败要说读失败（2026-12-24）：以前这里塞一个空数组，
      // 页面上就显示「这个角色还没接过活」——明明是读挂了，
      // 却看着像「它一次活都没接过」，把人带偏。
      设施工错(String(e?.message ?? e));
    }
  };

  // 四只手都走这一个口（2026-12-24）：冻结 / 启用 / 换模型 / 改名。
  // 回的是管理器的原话（「（...）」开头 = 没成），照着显示就行。
  const 动 = async (名, 动作, 值 = '') => {
    if (忙 !== '') return;
    设忙(名);
    设话('');
    设话错(false);
    try {
      const r = await fetch(接口('/agent/act'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名,
          动作,
          值
        })
      });
      const d = await r.json();
      设话(String(d.说明 ?? d.错误 ?? (d.ok ? '好了' : '没成')));
      设话错(d.ok !== true);
      if (d.ok === true) {
        设在改('');
        设新名('');
        重取();
      }
    } catch (e) {
      设话('没发出去：' + String(e?.message ?? e));
      设话错(true);
    }
    设忙('');
  };
  const 角色们 = 表?.角色们 ?? [];
  const 主脑 = 表?.主脑 ?? {
    模型: '',
    接口: '',
    允许根: [],
    工具数: 0
  };
  const 模型们 = 模型表?.models ?? [];
  return /*#__PURE__*/jsxRuntimeExports.jsxs(页, {
    名: "团队",
    说明: "角色是长期下属：有角色卡、有落盘的施工记录，派活时接着老账干。顶上是你自己（主脑）；下面的冻结、启用、换模型、改名，改完都记进对话账本。",
    错: 错 ? '读不到角色列表（' + String(错?.message ?? 错) + '）' : '',
    重取: 重取,
    表: 表,
    概览: [{
      值: 角色们.length,
      标签: '角色'
    }, {
      值: 角色们.filter(x => x.状态 === '启用').length,
      标签: '启用'
    }, {
      值: 角色们.filter(x => x.状态 !== '启用').length,
      标签: '冻结'
    }, {
      值: 角色们.reduce((s, x) => s + (Number(x.施工记录页数) || 0), 0),
      标签: '施工记录页'
    }],
    children: [话 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: 'sdesc ' + (话错 ? 'err' : 'ok'),
      children: 话
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "agt-card agt-boss",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-head",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "agt-name",
          children: "主脑"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "agt-tag",
          children: "你自己"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-meta",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "模型"
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 主脑.模型 || '—'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "接口"
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 主脑.接口 || '—'
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "允许根"
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: (主脑.允许根 ?? []).length
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "个"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "工具"
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 主脑.工具数 ?? 0
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "个 · 全放行"
          })]
        })]
      })]
    }), 角色们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "empty",
      children: "还没有角色。让长命用「建角色」建一个（比如叫「前端」「后端」「测试」），它会带角色卡和施工记录。"
    }) : 角色们.map(角 => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "agt-card",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-head",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "agt-name",
          children: 角.名
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: 'agt-state ' + (角.状态 === '启用' ? 'on' : 'off'),
          children: 角.在跑 === true ? '干活中' : 角.状态
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-meta",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "模型"
          }), " ", /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 角.模型 || '跟主脑'
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            children: ["· ", 角.接口 || 主脑.接口 || '主脑接口']
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "白名单"
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 角.工具白名单.length
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "个"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "允许根"
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 角.允许根.length
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "个"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "agt-m",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "施工记录"
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("b", {
            children: 角.施工记录页数
          }), ' ', /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "页"
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-ops",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          disabled: 忙 === 角.名,
          onClick: () => 动(角.名, 角.状态 === '启用' ? '冻结' : '启用'),
          children: 角.状态 === '启用' ? '冻结' : '启用'
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "agt-pickwrap",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "agt-tag",
            children: "换模型"
          }), /*#__PURE__*/jsxRuntimeExports.jsxs("select", {
            className: "agt-pick",
            value: 角.模型 || '',
            disabled: 忙 === 角.名,
            onChange: e => 动(角.名, '换模型', e.target.value),
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("option", {
              value: "",
              children: "跟主脑"
            }), [...new Set([...(模型们 ?? []), 角.模型].filter(Boolean))].map(m => /*#__PURE__*/jsxRuntimeExports.jsx("option", {
              value: m,
              children: m
            }, m))]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          disabled: 忙 === 角.名,
          onClick: () => {
            if (在改 === 角.名) {
              设在改('');
              设新名('');
            } else {
              设在改(角.名);
              设新名(角.名);
            }
          },
          children: 在改 === 角.名 ? '收起改名' : '改名'
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          onClick: () => 拉施工(角.名),
          children: 看施工 === 角.名 ? '收起施工记录' : '看施工记录'
        })]
      }), 在改 === 角.名 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "agt-rename",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "agt-rname",
          value: 新名,
          onChange: e => 设新名(e.target.value),
          placeholder: "新名字"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          disabled: 忙 === 角.名 || 新名.trim() === '' || 新名.trim() === 角.名,
          onClick: () => 动(角.名, '改名', 新名.trim()),
          children: "确定改名"
        })]
      }), 看施工 === 角.名 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "agt-log",
        children: 施工错 !== '' ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "empty",
          children: ["读不到施工记录：", 施工错]
        }) : 施工表 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: "在读施工记录……"
        }) : 施工表.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "empty",
          children: "这个角色还没接过活。"
        }) : 施工表.map(记 => /*#__PURE__*/jsxRuntimeExports.jsxs("details", {
          className: "agt-logitem",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("summary", {
            children: 记.名.replace(/\.md$/, '')
          }), /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
            className: "agt-logtext",
            children: 记.内容
          })]
        }, 记.文件))
      })]
    }, 角.名))]
  });
}// 项目卡面板（2026-12-24）
// 项目是主脑给一件长期活起的名字。卡上永远只有四行：目标/验收/状态/下一步。
// 这一页把那四行摆出来，外加施工记录页数（详细进度在盘上，不进上下文）。
//
// 状态和下一步能改，但改法是「编辑后提交给长命」——不是前端直接写盘。
// 为什么：项目卡是主脑写的单一真值，前端直接改就成了第二个写入方，
// 状态会对不上、账本会缺一笔。要改就让长命调 update_project。
function 项目页() {
  const {
    数据: 表,
    错,
    重取
  } = 用数据('项目表', '/projects', {
    保鲜: 3000
  });
  const [改谁, 设改谁] = reactExports.useState('');
  const [状态, 设状态] = reactExports.useState('');
  const [下一步, 设下一步] = reactExports.useState('');
  const [说, 设说] = reactExports.useState('');
  const 项目们 = 表?.项目们 ?? [];
  return /*#__PURE__*/jsxRuntimeExports.jsxs(页, {
    名: "项目",
    说明: "一个项目 = 主脑手里一件要跨很多轮的活。卡上四行是唯一真值：目标、验收、状态、下一步。详细过程沉在施工记录里，不占上下文。",
    错: 错 ? '读不到项目列表（' + String(错?.message ?? 错) + '）' : '',
    重取: 重取,
    表: 表,
    children: [说 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "sdesc",
      children: 说
    }), 项目们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "empty",
      children: "还没有项目。当一件活需要分好几次派、或者好几个角色一起干的时候，长命会建个项目。"
    }) : 项目们.map(项 => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "prj-card",
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "shead",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-name",
          children: 项.名
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "sp"
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "shead-n",
          children: ["施工记录 ", 项.施工记录页数, " 页"]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "prj-line",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-key",
          children: "目标"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-val",
          children: 项.目标 || '（还没写）'
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "prj-line",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-key",
          children: "验收"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-val",
          children: 项.验收 || '（还没写）'
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "prj-line",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-key",
          children: "状态"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-val",
          children: 项.状态 || '（还没写）'
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "prj-line",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-key",
          children: "下一步"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "prj-val",
          children: 项.下一步 || '（还没写）'
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "srow",
        style: {
          marginTop: 6
        },
        children: 改谁 === 项.名 ? /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
            className: "prj-input",
            value: 状态,
            placeholder: "新的状态",
            onChange: e => 设状态(e.target.value)
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("input", {
            className: "prj-input",
            value: 下一步,
            placeholder: "新的下一步",
            onChange: e => 设下一步(e.target.value)
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: () => 设改谁(''),
            children: "收起"
          }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            title: "改状态和下一步得让长命来写（前端不直接改盘，免得状态对不上账）",
            onClick: () => {
              // 这页是只读的：把想改的摆出来，让用户去跟长命说。
              const 话 = '要改「' + 项.名 + '」：状态改成「' + (状态 || 项.状态) + '」，下一步改成「' + (下一步 || 项.下一步) + '」。';
              设说('把这句话发给长命，它调 update_project 落盘：' + 话);
            },
            children: "照这句话改"
          })]
        }) : /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "linkbtn",
          onClick: () => {
            设改谁(项.名);
            设状态(项.状态 ?? '');
            设下一步(项.下一步 ?? '');
          },
          children: "改状态 / 下一步"
        })
      })]
    }, 项.名))]
  });
}// 技能书架面板（2026-12-24）
// 技能 = 一份份「这类事该怎么做、有哪些坑」的 markdown 手册。
// 用到的时候按关键词召回进上下文，用不到就不占地方。
//
// 保鲜提醒是这一页的重点：每份技能自己写「最后核对：YYYY-MM-DD」，
// 超过 30 天没核对就标红——旧的手册照抄会出事，不如先验一遍。
function 技能页() {
  const {
    数据: 表,
    错,
    重取
  } = 用数据('技能表', '/skills', {
    保鲜: 5000
  });
  const [开着, 设开着] = reactExports.useState('');
  const [全文, 设全文] = reactExports.useState(null);
  const 读一份 = async 名 => {
    if (开着 === 名) {
      设开着('');
      设全文(null);
      return;
    }
    设开着(名);
    设全文(null);
    try {
      const r = await fetch(接口('/skill?名=' + encodeURIComponent(名)));
      const d = await r.json();
      if (d.ok !== true) throw new Error(d.错误 ?? '读不到');
      设全文(d);
    } catch (e) {
      设全文({
        文本: '（读不到：' + String(e?.message ?? e) + '）'
      });
    }
  };
  const 技能们 = 表?.技能们 ?? [];
  return /*#__PURE__*/jsxRuntimeExports.jsx(页, {
    名: "技能",
    说明: "书架上每份是一本手册：这类活该怎么做、有哪些坑。派活时按关键词自动捞相关的进上下文。超了一个月没核过的会标红——旧手册别照抄，先照实验一遍。",
    错: 错 ? '读不到技能列表（' + String(错?.message ?? 错) + '）' : '',
    重取: 重取,
    表: 表,
    children: 技能们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "empty",
      children: "书架还是空的。长命干完活如果发现某套步骤值得复用，会自己写一份上来（这一页只读——写不进也改不了，都得长命自己来）。"
    }) : 技能们.map(项 => {
      const 过期 = Number(项.天数) > 30;
      return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: 'skl-card' + (过期 ? ' stale' : ''),
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "shead",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "skl-name",
            children: 项.名
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "sp"
          }), 项.天数 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "skl-day warn",
            children: "没写核对日期"
          }) : 过期 ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "skl-day bad",
            children: [项.天数, " 天没核对"]
          }) : /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
            className: "skl-day",
            children: [项.天数, " 天前核对"]
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "sdesc",
          children: 项.说明 || '（没写说明）'
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "srow",
          style: {
            marginTop: 6
          },
          children: /*#__PURE__*/jsxRuntimeExports.jsx("button", {
            className: "linkbtn",
            onClick: () => 读一份(项.名),
            children: 开着 === 项.名 ? '收起' : '读全文'
          })
        }), 开着 === 项.名 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "skl-body",
          children: 全文 === null ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "empty",
            children: "在读……"
          }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
            children: [全文.提醒 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: 'skl-remind' + (Number(全文.天数) > 30 ? ' bad' : ''),
              children: 全文.提醒
            }), /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
              className: "skl-text",
              children: 全文.文本
            })]
          })
        })]
      }, 项.名);
    })
  });
}// 检查点页（2026-12-27）：看宿主给工作篮留下的文件前像，确认后才往回退。
const 类表 = ['auto', 'manual', 'safety', 'cmd'];
function 显示值(v) {
  return typeof v === 'boolean' ? v ? '开' : '关' : String(v ?? '—');
}
function 配置行们(c) {
  if (!c || typeof c !== 'object') return [];
  return [['单文件上限', c.单文件上限MB + ' MB'], ['总量上限', c.总上限MB + ' MB'], ['保留份数', c.保留份数 + ' 份'], ['保留天数', c.保留天数 + ' 天'], ['确认等待', c.确认等待秒 + ' 秒'], ['默认覆盖外部改动', 显示值(c.强制覆盖外部改动默认)], ['命令覆盖', 显示值(c.命令覆盖)], ['命令点保留', (c.命令点保留份数 ?? '—') + ' 份']];
}

/** 一条检查点：点开才读明细，不把几百个路径一次性堆进页面。 */
function 点卡({
  p,
  开着,
  明细,
  忙,
  展开,
  预览退
}) {
  const 名 = p.title || (类名表[p.kind] || p.kind) + '检查点';
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: 'cp-row-wrap' + (开着 ? ' open' : ''),
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "cp-row",
      onClick: () => {
        展开(p);
      },
      role: "button",
      tabIndex: 0,
      onKeyDown: e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          展开(p);
        }
      },
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "cp-chev",
        children: 开着 ? /*#__PURE__*/jsxRuntimeExports.jsx(ChevronDown, {
          size: 15
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(ChevronRight, {
          size: 15
        })
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: 'cp-kind ' + p.kind,
        children: 类名表[p.kind] ?? p.kind
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
        className: "cp-row-main",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-row-title",
          children: [名, p.complete === false ? /*#__PURE__*/jsxRuntimeExports.jsx("em", {
            className: "cp-incomplete",
            children: "不完整"
          }) : null]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-row-meta",
          children: [时字(p.createdAt), ' · ', p.fileCount ?? 0, " 个文件", p.newCount ? `（新建 ${p.newCount}）` : '', ' · ', 字节字(p.totalBytes), p.skippedCount ? ` · 跳过 ${p.skippedCount}` : '', p.trigger ? ` · ${p.trigger}` : '', p.session ? ` · ${p.session}` : '']
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
        type: "button",
        className: "cp-btn cp-prevbtn",
        disabled: 忙,
        onClick: e => {
          e.stopPropagation();
          预览退(p);
        },
        children: [忙 === 'preview:' + p.id ? /*#__PURE__*/jsxRuntimeExports.jsx(LoaderCircle, {
          size: 14,
          className: "cp-spin"
        }) : /*#__PURE__*/jsxRuntimeExports.jsx(RotateCcw, {
          size: 14
        }), "预览退回"]
      })]
    }), 开着 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "cp-detail",
      children: !明细 || 明细.loading ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-muted",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(LoaderCircle, {
          size: 13,
          className: "cp-spin"
        }), " 在读这个检查点的明细…"]
      }) : 明细.error ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-error",
        children: 明细.error
      }) : (() => {
        const 点 = 明细.point || {};
        return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
            className: "cp-detail-meta",
            children: [/*#__PURE__*/jsxRuntimeExports.jsx("span", {
              children: /*#__PURE__*/jsxRuntimeExports.jsx("code", {
                children: p.id
              })
            }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              children: ["seq ", p.seq ?? '—']
            }), p.anchorSeq !== null && p.anchorSeq !== undefined ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              children: ["锚 seq ", p.anchorSeq]
            }) : null, p.session ? /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
              children: ["会话 ", p.session]
            }) : null, p.complete === false && /*#__PURE__*/jsxRuntimeExports.jsx("span", {
              className: "cp-incomplete",
              children: "这个点没存全（被规则跳过或超过上限）"
            })]
          }), /*#__PURE__*/jsxRuntimeExports.jsx(检查点明细内容, {
            点: 点
          })]
        });
      })()
    })]
  });
}

/**
 * 关键文件清单（2026-12-31）：能改、能试算。
 * 为什么要有「试算」：白名单写错的最大后果不是报错，是**默默不保护**——
 * 图样打错一个斜杠，文件就不在网里了，而界面还显示「已开」。当场数一遍才对。
 */
function 关键文件区({
  初始 = [],
  通知 = null,
  刷新 = null
}) {
  const [们, 设们] = reactExports.useState(Array.isArray(初始) ? 初始 : []);
  const [新条, 设新条] = reactExports.useState('');
  const [试算表, 设试算表] = reactExports.useState([]);
  const [算时, 设算时] = reactExports.useState('');
  const [忙, 设忙] = reactExports.useState(false);
  const [错, 设错] = reactExports.useState('');
  const 键 = 列表 => (Array.isArray(列表) ? 列表 : []).join('\n');
  const 跑试算 = async (列表, 静 = false) => {
    try {
      const d = await 调检查点('/checkpoints/whitelist/check', {
        关键文件: 列表
      });
      设试算表(Array.isArray(d?.试算) ? d.试算 : []);
      设算时(键(列表));
      if (!静) 设错('');
      return true;
    } catch (e) {
      if (!静) 设错(String(e?.message ?? e));
      return false;
    }
  };

  // 打开就数一遍：让人马上知道现在的清单到底管着几个文件
  reactExports.useEffect(() => {
    void 跑试算(们, true);
  }, []);
  const 保存 = async () => {
    if (忙) return;
    设忙(true);
    设错('');
    try {
      const d = await 调检查点('/checkpoints/whitelist', {
        关键文件: 们
      });
      设们(Array.isArray(d?.清单) ? d.清单 : 们);
      设试算表(Array.isArray(d?.试算) ? d.试算 : []);
      设算时(键(Array.isArray(d?.清单) ? d.清单 : 们));
      通知?.('白名单存好了：' + (d?.清单?.length ?? 0) + ' 条');
      刷新?.();
    } catch (e) {
      设错(String(e?.message ?? e));
    } finally {
      设忙(false);
    }
  };
  const 加一条 = () => {
    const s = 新条.trim();
    if (s === '') return;
    if (!们.includes(s)) 设们([...们, s]);
    设新条('');
  };
  const 数 = p => 算时 === 键(们) ? 试算表.find(x => x.图样 === p) : null;
  const 认到 = p => {
    const x = 数(p);
    return x ? `认到 ${x.命中数} 个` : '没试算';
  };
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "cp-wl",
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "cp-wl-head",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
        size: 13
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        children: "关键文件：命令的前后像只管这些。清单外的文件被命令改了，这儿管不着。"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
        className: "cp-sp"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "cp-btn",
        onClick: () => 跑试算(们),
        disabled: 忙,
        children: "试算"
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "cp-btn primary cp-wl-save",
        onClick: 保存,
        disabled: 忙,
        children: "保存"
      })]
    }), 们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "cp-muted",
      children: "一条都没有：命令改了文件，检查点现在完全不管。"
    }) : /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "cp-wl-list",
      children: 们.map((p, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-wl-row",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
          className: "cp-input cp-wl-in",
          value: p,
          "aria-label": '第 ' + (i + 1) + ' 条关键文件图样',
          onChange: e => {
            const n = [...们];
            n[i] = e.target.value;
            设们(n);
          }
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: 'cp-wl-n' + (数(p)?.命中数 === 0 ? ' zero' : ''),
          children: 认到(p)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          type: "button",
          className: "cp-x",
          "aria-label": "删掉这条图样",
          onClick: () => 设们(们.filter((_, j) => j !== i)),
          children: "×"
        })]
      }, i))
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "cp-wl-add",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("input", {
        className: "cp-input",
        value: 新条,
        placeholder: "加一条图样，例：家/记忆/人格/*.md（相对项目根，* 不跨目录，** 跨目录）",
        onChange: e => 设新条(e.target.value),
        onKeyDown: e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            加一条();
          }
        }
      }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
        type: "button",
        className: "cp-btn",
        onClick: 加一条,
        disabled: 忙,
        children: "加一条"
      })]
    }), 错 !== '' && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
      className: "cp-error",
      role: "alert",
      children: 错
    })]
  });
}
function 检查点页({
  会话号 = '',
  通知 = null
}) {
  const [状, 设状] = reactExports.useState(null);
  const [列, 设列] = reactExports.useState(null);
  const [错, 设错] = reactExports.useState('');
  const [滤, 设滤] = reactExports.useState('全部');
  const [开着表, 设开着表] = reactExports.useState({});
  const [忙, 设忙] = reactExports.useState('');
  const [确认, 设确认] = reactExports.useState(null);
  const [要打点, 设要打点] = reactExports.useState(false);
  const 读 = reactExports.useCallback(async (轻声 = false) => {
    try {
      const [s, l] = await Promise.all([调检查点('/checkpoints/status'),
      // 2026-12-31：全部记录页要看到所有会话的检查点（会话号按天变，筛了就只剩今天的）。
      调检查点('/checkpoints/list?limit=200')]);
      设状(s);
      设列(l);
      设错('');
    } catch (e) {
      if (!轻声) {
        设错(String(e?.message ?? e));
        设列(旧 => 旧 ?? {
          ok: true,
          points: [],
          total: 0,
          bytes: 0,
          enabled: false
        });
      }
    }
  }, [会话号]);
  reactExports.useEffect(() => {
    读();
  }, [读]);
  reactExports.useEffect(() => {
    const 钟 = setInterval(() => {
      读(true);
    }, 15000);
    const 退 = 订检查点(ev => {
      if (ev?.类型 === '刷新' || ev?.kind === 'checkpoint') 读(true);
    });
    return () => {
      clearInterval(钟);
      退();
    };
  }, [读]);
  const 展开 = reactExports.useCallback(async p => {
    if (开着表[p.id]?.open) {
      设开着表(旧 => ({
        ...旧,
        [p.id]: {
          ...旧[p.id],
          open: false
        }
      }));
      return;
    }
    设开着表(旧 => ({
      ...旧,
      [p.id]: {
        open: true,
        loading: true,
        point: 旧[p.id]?.point ?? null
      }
    }));
    try {
      const d = await 调检查点('/checkpoints/item?id=' + encodeURIComponent(p.id));
      设开着表(旧 => ({
        ...旧,
        [p.id]: {
          open: true,
          loading: false,
          point: d.point
        }
      }));
    } catch (e) {
      设开着表(旧 => ({
        ...旧,
        [p.id]: {
          open: true,
          loading: false,
          error: String(e?.message ?? e)
        }
      }));
    }
  }, [开着表]);
  const 预览退 = reactExports.useCallback(async p => {
    if (忙) return;
    设忙('preview:' + p.id);
    try {
      const 预 = await 调检查点('/checkpoints/preview', {
        id: p.id
      });
      if (!预.token) {
        通知?.(预.message ?? '没有需要退回的改动');
        return;
      }
      设确认({
        来源: 'ui',
        ...预
      });
    } catch (e) {
      通知?.(String(e?.message ?? e));
    } finally {
      设忙('');
    }
  }, [忙, 通知]);
  const 手动成 = reactExports.useCallback(d => {
    const 数 = Array.isArray(d?.skipped) ? d.skipped.length : 0;
    通知?.('打好了检查点' + (数 ? `，跳过 ${数} 项（敏感文件/排除目录/过大过多）` : ''));
    读(true);
  }, [通知, 读]);
  const 清理 = reactExports.useCallback(async () => {
    if (忙) return;
    const 行吗 = typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm('清理超过份数或天数的旧检查点？最早自动点和最新退前保护点会保留。') : true;
    if (!行吗) return;
    设忙('clean');
    try {
      const d = await 调检查点('/checkpoints/cleanup', {});
      通知?.('清理完成：删了 ' + Number(d.removed ?? d.删除 ?? 0) + ' 个旧点');
      await 读(true);
    } catch (e) {
      通知?.(String(e?.message ?? e));
    } finally {
      设忙('');
    }
  }, [忙, 读, 通知]);
  const 点们 = Array.isArray(列?.points) ? 列.points : [];
  const 分类数 = reactExports.useMemo(() => {
    const 数 = {
      全部: 点们.length,
      auto: 0,
      manual: 0,
      safety: 0,
      cmd: 0
    };
    for (const p of 点们) if (数[p.kind] !== undefined) 数[p.kind] += 1;
    return 数;
  }, [点们]);
  const 显示们 = 滤 === '全部' ? 点们 : 点们.filter(p => p.kind === 滤);
  const 配 = 状?.配置 || 列?.limits || {};
  const 关键们 = Array.isArray(状?.关键文件) ? 状.关键文件 : Array.isArray(配.关键文件) ? 配.关键文件 : [];
  const 是开 = 状 ? 状.开 !== false : 列?.enabled === true;
  const 点总 = 列?.total ?? 点们.length;
  const 字节总 = 状?.对象字节 ?? 列?.bytes ?? 0;
  return /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
    children: [/*#__PURE__*/jsxRuntimeExports.jsxs(页, {
      名: "检查点",
      说明: "宿主给工作篮里的普通文件留的前像。自动点由写文件前自动生成；要退回先预览，点确认后才动文件。",
      重取: () => {
        if (!忙) 读();
      },
      错: 错,
      表: 列,
      children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-headline",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: 'cp-live' + (是开 ? '' : ' off'),
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {}), 是开 ? '自动检查点已开' : '自动检查点已关 · 仍可手动打点']
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-meta",
          children: ["保留近 ", 显示值(配.保留份数 ?? 配.保留点数 ?? '—'), " 份 / ", 显示值(配.保留天数 ?? '—'), " 天；单文件到 ", 显示值(配.单文件上限MB ?? 配.单文件MB ?? '—'), " MB 为止；命令覆盖 ", 显示值(配.命令覆盖)]
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "cp-sp"
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          type: "button",
          className: "cp-btn cp-addbtn",
          onClick: () => 设要打点(true),
          disabled: 忙 !== '',
          title: "现在给工作篮或指定路径手动存一份前像（关了自动也能手动）",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx(Plus, {
            size: 15
          }), " 手动打点"]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          type: "button",
          className: "cp-btn cp-clearbtn",
          onClick: 清理,
          disabled: 忙 !== '',
          title: "按保留份数/天数清掉旧点，最早自动点和最新退前保护点不动",
          children: [忙 === 'clean' ? /*#__PURE__*/jsxRuntimeExports.jsx(LoaderCircle, {
            size: 14,
            className: "cp-spin"
          }) : /*#__PURE__*/jsxRuntimeExports.jsx(Trash2, {
            size: 14
          }), "清理旧点"]
        })]
      }), !是开 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-warnbox cp-offbox",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(TriangleAlert, {
          size: 16
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: "自动检查点现在关着：宿主写文件前不会自动留前像；仍可手动打点，也可预览/退回已经存下的点。要自动安全网，把配置里的「检查点.开」设回 true 并重启宿主。"
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-overview",
        children: [/*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-ov",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: 点总
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "个检查点"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-ov",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: 字节字(字节总)
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "对象库占用"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-ov",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: 分类数.auto ?? 0
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "自动前像"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-ov",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: 分类数.safety ?? 0
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "退前保护"
          })]
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
          className: "cp-ov",
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("b", {
            className: "num",
            children: 分类数.cmd ?? 0
          }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            children: "命令改动"
          })]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-cfg",
        children: 配置行们(配).map(([k, v]) => /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
            children: k
          }), v]
        }, k))
      }), /*#__PURE__*/jsxRuntimeExports.jsx(关键文件区, {
        初始: 关键们,
        通知: 通知,
        刷新: () => 读(true)
      }, 关键们.join('\n')), 状?.库目录 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-where",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
          size: 13
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          children: ["对象库在 ", /*#__PURE__*/jsxRuntimeExports.jsx("code", {
            children: 状.库目录
          }), "；只收普通文件，敏感名 / 排除目录 / 符号链接不进库。"]
        })]
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-tabs",
        role: "tablist",
        "aria-label": "按类型筛检查点",
        children: [['全部', ...类表].map(k => /*#__PURE__*/jsxRuntimeExports.jsxs("button", {
          type: "button",
          role: "tab",
          "aria-selected": 滤 === k,
          className: 'cp-tab' + (滤 === k ? ' on' : ''),
          onClick: () => 设滤(k),
          children: [k === '全部' ? '全部' : 类名表[k], " ", /*#__PURE__*/jsxRuntimeExports.jsx("span", {
            className: "num",
            children: 分类数[k] ?? 0
          })]
        }, k)), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          className: "cp-sp"
        }), /*#__PURE__*/jsxRuntimeExports.jsxs("span", {
          className: "cp-muted",
          children: ["全部会话的保留点", 列?.total !== undefined ? ` · 共 ${列.total}` : '']
        })]
      }), 显示们.length === 0 ? /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-empty",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(ShieldCheck, {
          size: 22
        }), /*#__PURE__*/jsxRuntimeExports.jsx("b", {
          children: 点们.length === 0 ? '还没有检查点' : '这一类里是空的'
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: 点们.length === 0 ? '宿主下次写文件前会自动留前像；也可以点上面的「手动打点」先存一份。' : '换个筛选项看看。'
        })]
      }) : /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "cp-list",
        children: 显示们.map(p => /*#__PURE__*/jsxRuntimeExports.jsx(点卡, {
          p: p,
          开着: 开着表[p.id]?.open === true,
          明细: 开着表[p.id],
          忙: 忙,
          展开: 展开,
          预览退: 预览退
        }, p.id))
      }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "cp-footnote",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx(TriangleAlert, {
          size: 14
        }), /*#__PURE__*/jsxRuntimeExports.jsx("span", {
          children: "边界：这里只保存和恢复文件内容，不管命令的外部副作用（网络、进程、已发出的消息），也不是整机备份或 Git 替代。退回前会自动留一个退前保护点；默认不覆盖外部改过的文件，跳过项会列在预览里。手动「清理旧点」只清超过保留份数和保留天数的旧点，最早自动点和最新退前保护点不动。命令造成的改动只覆盖上面那份「关键文件」清单，清单外的文件命令改了这儿管不着；命令点只在命令跑完的那段时间里比对，不是全程盯着。"
        })]
      })]
    }), 确认 && /*#__PURE__*/jsxRuntimeExports.jsx(检查点确认框, {
      初件: 确认,
      关: () => 设确认(null),
      通知: 通知
    }, String(确认.token || 确认.pointId || 'cp')), 要打点 && /*#__PURE__*/jsxRuntimeExports.jsx(打点框, {
      会话号: 会话号,
      关: () => 设要打点(false),
      成了: 手动成
    })]
  });
}// 插件 SDK（2026-12-01）：插件不自己引 React，从这儿拿，保证跟壳共用一份。
function 建SDK() {
  const sdk = {
    React: React本体,
    useState: reactExports.useState,
    useEffect: reactExports.useEffect,
    useRef: reactExports.useRef,
    useCallback: reactExports.useCallback,
    memo: reactExports.memo,
    挂,
    注册服务,
    卸服务,
    取服务
  };
  try {
    window.__UI__ = sdk;
  } catch (e) {
    静默(e, '插件SDK');
  }
  return sdk;
}function 报界面错(消息, 栈) {
  try {
    fetch(接口('/ui-error'), {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        消息: String(消息 ?? ""),
        栈: String(栈 ?? ""),
        地址: location.href
      })
    }).catch(() => {});
  } catch (e) {
    静默(e, 'App');
  }
}
class 兜错 extends reactExports.Component {
  constructor(props) {
    super(props);
    this.state = {
      错: null
    };
  }
  static getDerivedStateFromError(错) {
    return {
      错
    };
  }
  componentDidCatch(错, 信息) {
    try {
      console.error("界面出错：", 错, 信息);
    } catch (e) {
      静默(e, 'App');
    }
    报界面错(错?.message ?? 错, 错?.stack ?? "");
  }
  render() {
    if (this.state.错 !== null) {
      return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "crashcard",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "crashcard-title",
          children: "界面这一块崩了，但壳还在"
        }), /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "crashcard-desc",
          children: "把下面这句发给我，我照着修："
        }), /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
          className: "crashcard-code",
          children: String(this.state.错?.message ?? this.state.错)
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "iconbtn",
          onClick: () => location.reload(),
          children: "重载页面"
        })]
      });
    }
    return this.props.children;
  }
}
/* ---------------- 小块 ---------------- */

/** 这一轮注入了什么：像 DSH 那样一段一个块，点开看正文。 */

/**
 * 念出来：按句排队，一句合成好就开口，不等整段（2026-12-01 改）。
 * 之前是把整段丢给 /speak，等它合成完才出声，长回复要等十几秒。
 */
/**
 * 念的队列（2026-12-01 改）：排进去就立刻开始合成，播的时候按顺序取。
 * 以前是「念完一句才去合成下一句」，句和句之间会空一两秒。
 */

/** 心跳那一轮的标记：一眼看出「这是它自己醒的」（2026-11-30）。 */
/** 天摘要卡：一天一条，点开才展开（2026-12-01）。 */

/** 自己的弹框：输入 / 确认都用它，样式跟页面一致。（2026-11-30） */
function 弹框({
  配置,
  关
}) {
  const 有选项 = Array.isArray(配置.选项们) && 配置.选项们.length > 0;
  const 字段们 = 配置.字段们 ?? (配置.输入 || 有选项 ? [{
    名: '值',
    标签: 有选项 ? '或者自己写' : '',
    值: 配置.值 ?? '',
    多行: 配置.输入 ? 3 : 1
  }] : []);
  const [值们, 设值们] = reactExports.useState(() => Object.fromEntries(字段们.map(x => [x.名, x.值 ?? ''])));
  const 改一个 = (名, v) => 设值们(旧 => ({
    ...旧,
    [名]: v
  }));
  const 定 = () => {
    关();
    配置.动作?.(值们);
  };
  const 取消 = () => {
    关();
    配置.取消动作?.(值们);
  };
  return /*#__PURE__*/jsxRuntimeExports.jsx("div", {
    className: "mask",
    onMouseDown: e => {
      if (e.target === e.currentTarget) 取消();
    },
    children: /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "modal",
      onKeyDown: e => {
        if (e.key === 'Escape') 取消();
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) 定();
      },
      children: [/*#__PURE__*/jsxRuntimeExports.jsx("h3", {
        children: 配置.标题
      }), 配置.状态 && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "approvalstate",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("i", {
          className: "dot"
        }), 配置.状态]
      }), 配置.说明 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "desc",
        children: 配置.说明
      }), 配置.代码 && /*#__PURE__*/jsxRuntimeExports.jsx("pre", {
        className: "approvalcode",
        children: 配置.代码
      }), Array.isArray(配置.选项们) && 配置.选项们.length > 0 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
        className: "choices",
        children: 配置.选项们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "choice",
          onClick: () => {
            关();
            配置.动作?.({
              文本: x
            });
          },
          children: x
        }, i))
      }), 字段们.map((x, i) => /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        style: {
          marginBottom: i === 字段们.length - 1 ? 0 : 10
        },
        children: [x.标签 && /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "flabel",
          children: x.标签
        }), /*#__PURE__*/jsxRuntimeExports.jsx("textarea", {
          autoFocus: i === 0,
          className: 'finput' + ((x.多行 ?? 1) > 1 ? ' tall' : ''),
          rows: x.多行 ?? 1,
          value: 值们[x.名] ?? '',
          placeholder: x.占位 ?? '',
          onChange: e => 改一个(x.名, e.target.value)
        })]
      }, x.名)), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
        className: "actions",
        children: [/*#__PURE__*/jsxRuntimeExports.jsx("button", {
          onClick: 取消,
          children: 配置.取消 ?? '取消'
        }), /*#__PURE__*/jsxRuntimeExports.jsx("button", {
          className: "pri",
          onClick: 定,
          children: 配置.确定 ?? '确定'
        })]
      })]
    })
  });
}

/* ---------------- 对话页 ---------------- */

/**
 * 右侧预览面板（2026-12-01）：点文件就在右边读，边框能拖、松手记住宽度。
 */

/** 核心根服务器：七个服务 + 最近一轮注了什么 + 阈值（只读，2026-11-30）。 */
/** 余额条：真余额 + 充值入口（2026-11-30）。 */
/** 人格面板：宪法能改，其余只读（2026-11-30）。 */
/** 可改的人格档：编辑框 + 保存（写前自动备份）。2026-12-01 */
/** 插件页：根服务在不在、可选能力开没开（2026-12-01）。 */
/* ---------------- 记忆页 ---------------- */

/* ---------------- 设置页 ---------------- */

/** 模型接口：填地址、填钥匙、测连通、设默认（2026-11-30）。 */

/* ---------------- 主界面 ---------------- */

function App() {
  // 界面插件：运行时按清单加载；插件版一变就整体卸载再装（2026-12-01）
  const [插件版, 设插件版] = reactExports.useState(0);
  reactExports.useEffect(() => {
    window.__重装插件 = () => 设插件版(n => n + 1);
    let 活着 = true;
    const 卸们 = [];
    const 装 = async () => {
      const sdk = 建SDK();
      const 清单 = (await 取一次('界面插件清单', '/ui-plugin/清单.json')) ?? [];
      for (const 项 of 清单.filter(x => x.启用 !== false)) {
        if (!活着) break;
        try {
          const m = await import(接口('/ui-plugin/' + 项.文件));
          if (typeof m.装 === "function") {
            const 卸 = m.装(sdk);
            if (typeof 卸 === "function") 卸们.push(卸);
          }
        } catch (e) {
          console.warn("插件没装上：" + 项.名, e);
        }
      }
    };
    装();
    return () => {
      活着 = false;
      for (const f of 卸们) {
        try {
          f();
        } catch (e) {
          静默(e, 'App');
        }
      }
    };
  }, [插件版]);
  const [页, 设页] = reactExports.useState('chat');
  const [条们, 设条们] = reactExports.useState([]);
  const [忙, 设忙] = reactExports.useState(false);
  const [状态, 设状态] = reactExports.useState('');
  // 模型表和默认模型走共享状态（2026-12-12）：设置页的下拉框、输入框那个胶囊原来各取一遍。
  const {
    数据: 模型表
  } = 用数据('模型表', '/models');
  const {
    数据: 配置
  } = 用数据('配置', '/config');
  const 模型们 = 模型表?.models ?? [];
  const 当前模型 = 配置?.model ?? 模型表?.default ?? '';
  const [版本, 设版本] = reactExports.useState('');
  const [就绪, 设就绪] = reactExports.useState(false);
  const [用量, 设用量] = reactExports.useState(null);
  const [会话们, 设会话们] = reactExports.useState([]);
  const [当前号, 设当前号] = reactExports.useState('');
  const [框, 设框] = reactExports.useState(null);
  // 主脑调 checkpoint_restore 时由 SSE 推醒，弹在壳根上：不在对话页也能确认。
  const [检查点询问, 设检查点询问] = reactExports.useState(null);
  // 状态右栏（2026-12-24）：改成抽屉，按需打开。面板页一律不开。
  const [开状态栏, 设开状态栏] = reactExports.useState(false);
  // 外观三样（侧宽、字号、字体）抽成钩子了（2026-12-05）：逻辑在 外观.js。
  const {
    拖侧栏,
    字号,
    设字号,
    字体,
    设字体
  } = use外观();
  const [提醒, 设提醒] = reactExports.useState(null);
  // 两拍压缩的当前状态（2026-12-25）：待压区间、摘要稿写好了没有。刷新/回合结束/手动轮询同步。
  const [压缩态, 设压缩态] = reactExports.useState(null);

  // 有轮在跑时不刷历史（2026-12-10 不发飘）：账本要整轮跑完才写，
  // 这时候刷历史会把正在跑的那一轮整份顶掉——发出去的话会从界面上消失，模型却还在跑。
  // 会话列表照常刷。
  const 忙Ref = reactExports.useRef(false);
  reactExports.useEffect(() => {
    忙Ref.current = 忙;
  }, [忙]);
  const 刷新会话 = reactExports.useCallback(async () => {
    if (!忙Ref.current) {
      try {
        const r = await fetch(接口('/history'));
        const d = await r.json();
        设条们((d.messages ?? []).map((m, i) => ({
          id: 'h' + i,
          role: m.role === 'system' ? 'sys' : m.role === 'user' ? 'me' : 'you',
          来源: m.来源 ?? '',
          parts: Array.isArray(m.parts) ? m.parts : [{
            type: 'text',
            text: String(m.content ?? '')
          }],
          注入: Array.isArray(m.注入) ? m.注入 : null,
          // 每条带上它在账本里的 seq：鼠标放上去才能出「改 / 删」
          seq: m.seq,
          时间: m.时间 ?? 0,
          // 这一轮跑了多久（2026-12-24）：后端按「用户开口 → 长命答完」算好的。
          // 不带过来的话，前端只能用消息开始时间减用户时间，算出来是响应延迟（几秒），不是整轮时长。
          秒: m.秒 ?? 0,
          改写: m.改写 ?? null,
          seqs: Array.isArray(m.seqs) ? m.seqs : m.seq !== undefined ? [m.seq] : [],
          流式: false
        })));
        if (d.用量) 设用量(d.用量);
        设压缩态(d.压缩态 ?? null);
      } catch (e) {
        静默(e, 'App');
      }
    }
    try {
      const r = await fetch(接口('/sessions'));
      const d = await r.json();
      设会话们(d.会话们 ?? []);
      设当前号(d.当前号 ?? '');
    } catch (e) {
      静默(e, 'App');
    }
  }, []);
  reactExports.useEffect(() => {
    (async () => {
      await 取一次('模型表', '/models');
      await 取一次('配置', '/config');
      await 刷新会话();
      // 版本戳：页面上看得见，一眼知道是不是新包
      const meta = document.querySelector('meta[name="build"]');
      设版本(meta?.getAttribute('content') ?? '');
      设就绪(true);
    })();
  }, []);

  // 换模型（2026-12-24）：走 /model/set —— 选中哪个模型，服务端就换到拥有它的那条接口
  // （地址、钥匙、适配器一起跟着走）。以前这里只改模型名，钥匙还是旧那家的。
  const 换模型 = reactExports.useCallback(async m => {
    try {
      const r = await fetch(接口('/model/set'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          名: m
        })
      });
      const d = await r.json();
      if (!d.ok) throw new Error(d.错误 ?? '换不了');
    } catch (e) {
      静默(e, 'App');
    }
    // 不管成没成，都以服务端的真值为准，别让界面骗人
    await 取一次('模型表', '/models', {
      强制: true
    });
    await 取一次('配置', '/config', {
      强制: true
    });
    // 团队页顶上那条主脑状态条跟着换（2026-12-24）：角色表作废，下次进团队页现取。
    作废数据('角色表');
  }, []);
  const 开新会话 = reactExports.useCallback(async () => {
    try {
      await fetch(接口('/new'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: '{}'
      });
      await 刷新会话();
      设页('chat');
    } catch (e) {
      静默(e, 'App');
    }
  }, [刷新会话]);
  const 切到会话 = reactExports.useCallback(async 号 => {
    // 点到的就是当前会话：不发切换请求（不碰正在跑的那一轮），但照样回到对话页（2026-12-10 侧栏入口合并）
    if (号 === 当前号) {
      设页('chat');
      return;
    }
    try {
      await fetch(接口('/switch'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          号
        })
      });
      await 刷新会话();
      设页('chat');
    } catch (e) {
      静默(e, 'App');
    }
  }, [当前号, 刷新会话]);
  const 改名会话 = reactExports.useCallback(s => {
    设框({
      标题: '给这个会话起个名',
      说明: '留空就还用第一句话当标题。',
      输入: true,
      占位: s.标题,
      值: s.自起标题 || '',
      动作: async 入 => {
        // 弹框交出来的是个对象，别当字符串用（2026-12-01 修）
        const 新名 = String(入?.值 ?? 入 ?? '').trim();
        try {
          await fetch(接口('/rename'), {
            method: 'POST',
            headers: {
              'content-type': 'application/json'
            },
            body: JSON.stringify({
              号: s.号,
              标题: 新名
            })
          });
          await 刷新会话();
        } catch (e) {
          静默(e, 'App');
        }
      }
    });
  }, [刷新会话]);
  const 归档会话 = reactExports.useCallback(async (s, 归档) => {
    try {
      await fetch(接口('/archive'), {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          号: s.号,
          归档
        })
      });
      await 刷新会话();
    } catch (e) {
      静默(e, 'App');
    }
  }, [刷新会话]);
  const 清屏 = reactExports.useCallback(() => 设条们([]), []);

  // 最近一次没接住的异常：一闪而过的东西留在这儿，不用你眼疾手快（2026-12-01）
  const [最近异常, 设最近异常] = reactExports.useState("");
  reactExports.useEffect(() => {
    const 记 = e => {
      const r = e?.reason ?? e?.error ?? e;
      const 话 = String(r?.message ?? r ?? "未接住的异常");
      设最近异常(话.slice(0, 120));
    };
    window.addEventListener('error', 记);
    window.addEventListener('unhandledrejection', 记);
    return () => {
      window.removeEventListener('error', 记);
      window.removeEventListener('unhandledrejection', 记);
    };
  }, []);
  return /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
    className: "shell",
    children: [/*#__PURE__*/jsxRuntimeExports.jsx(侧栏, {
      忙: 忙,
      版本: 版本,
      开新会话: 开新会话,
      页: 页,
      设页: 设页,
      会话们: 会话们,
      当前号: 当前号,
      切到会话: 切到会话,
      改名会话: 改名会话,
      归档会话: 归档会话,
      拖侧栏: 拖侧栏,
      状态: 状态,
      当前模型: 当前模型
    }), /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "main",
      children: [/*#__PURE__*/jsxRuntimeExports.jsx(顶栏, {
        忙: 忙,
        状态: 状态,
        开状态栏: () => 设开状态栏(!开状态栏)
      }), /*#__PURE__*/jsxRuntimeExports.jsx(兜错, {
        children: !就绪 ? /*#__PURE__*/jsxRuntimeExports.jsx("div", {
          className: "page",
          children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
            className: "inner",
            children: /*#__PURE__*/jsxRuntimeExports.jsx("div", {
              className: "empty",
              children: "正在启动……"
            })
          })
        }) : /*#__PURE__*/jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, {
          children: [/*#__PURE__*/jsxRuntimeExports.jsx("div", {
            style: {
              display: 页 === 'chat' ? 'contents' : 'none'
            },
            children: /*#__PURE__*/jsxRuntimeExports.jsx(对话, {
              条们: 条们,
              设条们: 设条们,
              忙: 忙,
              设忙: 设忙,
              通知状态: 设状态,
              用量: 用量,
              设用量: 设用量,
              提醒: 提醒,
              设提醒: 设提醒,
              清提醒: () => 设提醒(null),
              压缩态: 压缩态,
              设压缩态: 设压缩态,
              刷新: 刷新会话,
              设框: 设框,
              有框: 框 !== null,
              可见: 页 === 'chat',
              当前号: 当前号,
              开检查点: () => 设页('checkpoints'),
              设检查点询问: 设检查点询问
            })
          }), 页 !== 'chat' && (页 === 'persona' ? /*#__PURE__*/jsxRuntimeExports.jsx(人格页, {
            设框: 设框
          }) : 页 === 'plugins' ? /*#__PURE__*/jsxRuntimeExports.jsx(插件页, {
            设框: 设框
          }) : 页 === 'kernel' ? /*#__PURE__*/jsxRuntimeExports.jsx(内核页, {}) : 页 === 'prompts' ? /*#__PURE__*/jsxRuntimeExports.jsx(提示词页, {}) : 页 === 'memory' ? /*#__PURE__*/jsxRuntimeExports.jsx(记忆, {}) : 页 === 'agents' ? /*#__PURE__*/jsxRuntimeExports.jsx(团队页, {}) : 页 === 'projects' ? /*#__PURE__*/jsxRuntimeExports.jsx(项目页, {}) : 页 === 'skills' ? /*#__PURE__*/jsxRuntimeExports.jsx(技能页, {}) : 页 === 'checkpoints' ? /*#__PURE__*/jsxRuntimeExports.jsx(检查点页, {
            会话号: 当前号,
            通知: 设状态
          }) : /*#__PURE__*/jsxRuntimeExports.jsx(设置, {
            模型们: 模型们,
            当前模型: 当前模型,
            换模型: 换模型,
            清屏: 清屏,
            字号: 字号,
            设字号: 设字号,
            字体: 字体,
            设字体: 设字体
          }))]
        })
      })]
    }), 页 === 'chat' && 开状态栏 && /*#__PURE__*/jsxRuntimeExports.jsx(右栏, {
      忙: 忙,
      状态: 状态,
      用量: 用量,
      页: 页
    }), /*#__PURE__*/jsxRuntimeExports.jsx(新版本条, {}), 最近异常 !== "" && /*#__PURE__*/jsxRuntimeExports.jsxs("div", {
      className: "lasterr",
      onClick: () => 设最近异常(""),
      title: "点一下关掉",
      children: ["最近一条异常：", 最近异常]
    }), 框 && /*#__PURE__*/jsxRuntimeExports.jsx(弹框, {
      配置: 框,
      关: () => 设框(null)
    }), 检查点询问 && /*#__PURE__*/jsxRuntimeExports.jsx(检查点确认框, {
      初件: 检查点询问,
      关: () => 设检查点询问(null),
      通知: 设状态
    })]
  });
}// 关掉浏览器的滚动恢复（2026-12-02）：强刷时它会跟「先到底」打架
try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
} catch (e) {
  静默(e, 'main');
}
function 报(标题, 错) {
  const d = document.createElement('pre');
  d.className = 'crashpad';
  d.textContent = 标题 + '：' + (错?.stack ?? 错?.message ?? String(错));
  document.body.appendChild(d);
}
window.addEventListener('error', e => 报('脚本出错', e.error ?? e.message));
window.addEventListener('unhandledrejection', e => 报('异常', e.reason));

// 装插件（2026-12-03）：装挂了只丢那一项能力，界面照起
// 装语音插件（2026-12-03）：开关关着就不装；装挂了只丢声音
// 语音插件由清单加载

try {
  const 根 = document.getElementById('root');
  if (!根) throw new Error('找不到 #root');
  根.innerHTML = '';
  clientExports.createRoot(根).render(/*#__PURE__*/React.createElement(App));
} catch (e) {
  报('界面没起来', e);
}})();
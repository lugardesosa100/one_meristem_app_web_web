export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  category: string;
  items: FaqItem[];
}

export type FaqSubsidiary = "msbl" | "mwml" | "trustees" | "mrpsl";

export const FAQS_BY_SUBSIDIARY: Record<FaqSubsidiary, FaqCategory[]> = {
  msbl: [
    {
      category: "General",
      items: [
        {
          question: "What does Meristem Stockbrokers do?",
          answer:
            "Meristem Stockbrokers Limited is the trading subsidiary of Meristem Securities, licensed as a Broker/Dealer on the Nigerian Exchange (NGX). It executes equity trades for individual and institutional clients and provides research and portfolio monitoring support.",
        },
        {
          question: "What other services does Meristem Stockbrokers offer?",
          answer: "Investment Advisory, Share transfer and recovery as well as Margin Lending.",
        },
      ],
    },
    {
      category: "MeriTrade",
      items: [
        {
          question: "What is MeriTrade?",
          answer:
            "MeriTrade is Meristem Stockbrokers' online trading platform, allowing customers to trade equities on the NGX in real time, monitor markets, access research, and manage their portfolio from the web or mobile app.",
        },
        {
          question: "How do I know when companies declare dividends?",
          answer:
            "Once you have notifications enabled on the app, you will constantly get dividend declarations of companies as well as other corporate actions.",
        },
        {
          question: "Can I view the historical performance of any stock on your platform?",
          answer:
            "Yes. The “STOCKS” section on the platform provides you with a list of all stocks that are listed on the Nigerian Exchange and their historical performance.",
        },
      ],
    },
    {
      category: "Onboarding",
      items: [
        {
          question: "How can I open a stockbroking account?",
          answer:
            "Create a stockbroking account in no time by clicking on the \"Create an Account\" icon on the MeriTrade mobile app or website (www.meritrade.com) and fill in your Contact Information, Next of Kin Information, Bank Information, and KYC Information.",
        },
        {
          question: "Can I open an account for a minor?",
          answer:
            "YES, you can. The following KYC documents are required: Birth certificate of the minor, passport photograph and parent's KYC documents.",
        },
        {
          question: "What are the requirements for opening an account for people in the diaspora?",
          answer: "Notarized KYC documents listed above as well as a self identification form.",
        },
        {
          question: "What is a CSCS account?",
          answer:
            "Central Securities Clearing System (CSCS) is a financial market infrastructure (FMI) for the Nigerian capital market which serves as a central depository for share certificates of companies quoted on the Nigerian stock exchange and sub-registry for all quoted securities (i.e. all shares bought and sold on the exchange are kept here).",
        },
        {
          question: "How long does it take to open a CSCS account?",
          answer: "It takes 48 hours after successful onboarding.",
        },
        {
          question: "I have an existing CSCS account do I need a new one?",
          answer: "YES, CSCS account number is unique to each firm, however you can maintain an existing CHN.",
        },
      ],
    },
    {
      category: "Funding",
      items: [
        {
          question: "How do I fund my Meritrade account?",
          answer:
            "The fastest and most convenient way to fund your trading account is through your dedicated Virtual Account. Simply click \"Add Money\" to view your Virtual Account details and make a transfer.",
        },
      ],
    },
    {
      category: "Buying Shares",
      items: [
        {
          question: "Do you advise on what shares to buy?",
          answer:
            "Yes. We give weekly stock recommendations to our clients based on strong fundamental and technical analysis. This can be accessed in the “Research” section on the platform.",
        },
        {
          question: "What are the official trading hours of the Nigerian Exchange Group (NGX)?",
          answer:
            "The market opens for trading at 9:30am and closes at 3:30pm, Monday-Friday (except Public Holidays). Orders placed outside market hours are to be placed at a limit price which will automatically be pushed in once trading commences.",
        },
        {
          question: "What is Limit and Market price?",
          answer:
            "Limit price allows you place your orders at a preferred price pending when it finds a match for execution. Market price allows you execute your orders at the prevailing market price.",
        },
        {
          question: "Can I subscribe to the Federal Government Of Nigeria Savings Bond through the App?",
          answer:
            "The FGN Savings Bond is available for subscription during the first full working week of each month (Monday to Friday), as determined by the Debt Management Office (DMO). If a month starts midweek, the offer opens on the following Monday and closes on Friday.",
        },
      ],
    },
    {
      category: "Selling Shares",
      items: [
        {
          question: "How long does it take to withdraw my money after my shares have been sold?",
          answer:
            "Proceeds from a completed sell order settles after T+1 day (one business day after the trade date). If you are enrolled on Direct Cash Settlement (DCS), your sale proceeds will be credited directly to your nominated bank account by CSCS upon settlement. If you are on the Exchange settlement, your sale proceeds will be credited to your MeriTrade wallet as available cash upon settlement, after which you can initiate a withdrawal to your registered bank account.",
        },
        {
          question: "Can I opt in/out of Direct Cash Settlement?",
          answer: "Yes, you can. By sending an email to contact@meristemng.com.",
        },
      ],
    },
    {
      category: "Margin Lending",
      items: [
        {
          question: "What is Margin Lending and its benefits?",
          answer:
            "It is a loan taken from your broker to buy securities. It magnifies your return on investment, makes taking opportunities in the market seamless because of ready availability of funds and the interest is charged only on the overdrawn amount and not on the entire Margin, hence you only get charged on what you use, making it better than a regular loan.",
        },
        {
          question: "What are the charges?",
          answer: "Interest rate is 29% (Floating rate) and 2% management fee.",
        },
        {
          question: "What is a Margin Call?",
          answer:
            "This is the notification gotten from your stockbroker when your equity contribution goes below the threshold called the maintenance margin. You will be required to bring in shares or funds to cover the difference.",
        },
      ],
    },
    {
      category: "Share Recovery/Transfer",
      items: [
        {
          question: "I have physical share certificates. How can I convert them into cash?",
          answer:
            "You will need to dematerialise your physical share certificates by converting them into electronic form and crediting them to your CSCS account. Once the shares have been credited to your CSCS account, you can sell them or purchase additional shares.",
        },
        {
          question: "I bought shares years ago but cannot remember the company names. What should I do?",
          answer:
            "You will need to request a CSCS Global Search to identify the shares registered in your name. Once the search results are available, we will guide you on the necessary steps to consolidate the identified holdings into your CSCS account, where applicable.",
        },
        {
          question: "I bought shares through a stockbroking firm that is now defunct. How can I retrieve my shares?",
          answer:
            "If your shares are held with a defunct stockbroking firm, you will need to process a Dead (Moribund) House Intermember Transfer through CSCS to move the shares to your CSCS account. If your shares are held with an active stockbroking firm, you will need to process a Live House Intermember Transfer instead. Once the transfer is completed, the shares will be reflected in your CSCS account.",
        },
      ],
    },
  ],

  mrpsl: [
    {
      category: "General",
      items: [
        {
          question: "Which companies' share registers are managed by Meristem Registrars?",
          answer: "Please see the attached list of client companies managed by Meristem Registrars.",
        },
      ],
    },
    {
      category: "Shares",
      items: [
        {
          question: "How can I find out how many shares I hold?",
          answer:
            "You can view your shareholdings by logging into MeriConnect, Meristem Registrars' online shareholder self-service portal. MeriConnect provides access to your portfolio, allowing you to view your holdings, dividend information, and other shareholder records. If you are not yet registered on MeriConnect or need assistance accessing your account, please contact Meristem Registrars support lines/email.",
        },
        {
          question: "How can I claim my outstanding share certificate?",
          answer:
            "Kindly submit all your share certificates (if any) to your stockbroker for full dematerialization of your shareholdings into your CSCS account.",
        },
        {
          question: "My shareholding with you and that at CSCS/stockbroker differs.",
          answer:
            "Please contact us for balance units of your shareholdings for onward dematerialization into your CSCS account as advised above.",
        },
      ],
    },
    {
      category: "Dividends",
      items: [
        {
          question: "How do I get my dividend paid directly into my bank account?",
          answer:
            "You can mandate your share account for payments of outstanding/future dividend payment into your bank account using the NIBSS E-Dividend Mandate Management System self-service link.",
        },
      ],
    },
    {
      category: "Probate Services",
      items: [
        {
          question: "What are Probate Services?",
          answer:
            "Probate Services help beneficiaries or personal representatives manage and transfer the assets of a deceased person. This includes assisting with the transmission of shares and other securities to the rightful beneficiaries in accordance with the law.",
        },
        {
          question: "How long does the probate process typically take?",
          answer:
            "The duration varies depending on the complexity of the estate, the completeness of the required documentation, and the processing time of the Probate Registry and other relevant parties. Clients are advised to submit all required documents promptly to avoid delays.",
        },
      ],
    },
  ],

  mwml: [
    {
      category: "General",
      items: [
        {
          question: "What services does Meristem Wealth Management offer?",
          answer:
            "MWML offers investment management services, mutual funds, discretionary portfolio management, treasury management, fixed income investments, financial planning, and digital investment solutions through WealthBuddy.",
        },
        {
          question: "Is Meristem Wealth Management regulated?",
          answer:
            "Yes. Meristem Wealth Management Limited is licensed and regulated by the Securities and Exchange Commission (SEC) of Nigeria.",
        },
        {
          question: "How do I start investing with Meristem Wealth Management?",
          answer:
            "You can start by opening an investment account through the WealthBuddy app or by contacting Meristem Wealth Management Limited via our contact details. Once your account is verified and funded, you can begin investing in available products.",
        },
      ],
    },
    {
      category: "WealthBuddy",
      items: [
        {
          question: "What is WealthBuddy?",
          answer:
            "WealthBuddy is Meristem's digital investment platform that allows you to save and invest in a range of investment products from your mobile device or online.",
        },
        {
          question: "Is WealthBuddy secure?",
          answer:
            "Yes. WealthBuddy uses industry-standard security measures to protect customer information and transactions. Users are encouraged to keep their emails/login credentials confidential and never share their OTP or PIN with anyone.",
        },
        {
          question: "What investment products are available on WealthBuddy?",
          answer:
            "WealthBuddy offers access to a variety of investment products, including Money/Equity Market Mutual Funds, Meristem Fixed Term Investment Portfolio, and other investment opportunities as they become available.",
        },
      ],
    },
    {
      category: "Onboarding",
      items: [
        {
          question: "How do I create a WealthBuddy account?",
          answer:
            "Download the WealthBuddy app from your device's app store or visit the WealthBuddy web platform, complete the registration process, verify your details, and fund your account to start investing.",
        },
        {
          question: "What is the minimum amount I can invest?",
          answer:
            "The minimum investment amount depends on the product you choose. The applicable minimum amount is displayed before you complete your investment.",
        },
      ],
    },
    {
      category: "Funding",
      items: [
        {
          question: "How do I fund my WealthBuddy account?",
          answer:
            "You can fund your WealthBuddy wallet using your dedicated virtual account. Log in to the WealthBuddy App, on the home page select Wallet, select Fund Wallet, copy your Virtual Account details, then transfer funds from any bank account to your dedicated virtual account. The funds will be credited to your WealthBuddy wallet upon successful transfer, and you can then use the funds in your wallet to credit any investment of choice.",
        },
      ],
    },
    {
      category: "Withdrawal",
      items: [
        {
          question: "How do I withdraw my money?",
          answer:
            "Log in to your WealthBuddy account, select the investment or wallet you wish to withdraw from, and follow the withdrawal instructions. Processing times vary depending on the investment product but typically takes an average of 24 hours.",
        },
        {
          question: "Can I withdraw my investment before maturity?",
          answer:
            "This depends on the investment product. Some investments allow early redemption, while others may have restrictions or penalties. Please refer to the product terms before investing.",
        },
        {
          question: "How can I contact WealthBuddy Support?",
          answer: "You can contact the WealthBuddy support team via email (crm@wealthbuddy.ng), live chat or calls.",
        },
        {
          question: "My daily interest on the Money Market Fund is not updating.",
          answer:
            "Daily interest accrues on your investment every day. However, due to periodic system processing, the accrued interest displayed on the app may not update in real time. Rest assured that your interest continues to accrue and will be accurately reflected.",
        },
        {
          question:
            "How does the reinvestment of accrued interest for the Money Market Fund (MMMF) work, and why can't I withdraw my interest?",
          answer:
            "Interest on Money Market Fund accrues daily but is accessible for withdrawal or reinvestment quarterly. At the end of each quarter, the accrued interest is either paid into your bank account or reinvested depending on your preference.",
        },
      ],
    },
  ],

  trustees: [
    {
      category: "General",
      items: [
        {
          question: "What does Meristem Trustees do?",
          answer:
            "Meristem Trustees provides trust administration services, including managing trust structures for estate planning, debenture/bond trusts, escrow arrangements, and other fiduciary services on behalf of clients.",
        },
      ],
    },
    {
      category: "Trust",
      items: [
        {
          question: "When should I establish a Trust?",
          answer: "When you have amassed wealth to an extent, intending to transfer it to your beneficiaries.",
        },
        {
          question: "What kind of assets are important to establish a Trust?",
          answer: "Everything of value can be put in a Trust e.g. Real Estate, Stocks, Investments etc.",
        },
        {
          question: "Can a beneficiary withdraw money from a Trust?",
          answer: "A beneficiary can only access the Trust fund in accordance with the provision of the Trust deed.",
        },
        {
          question: "What are the advantages of a Trust?",
          answer: "Yes, however the extent of control is as provided by applicable law and the Trust deed.",
        },
        {
          question: "I have a living trust already; do I also need a will?",
          answer:
            "This is largely dependent on your estate planning objective and the kind of assets owned, some assets may be suitably planned by writing a will.",
        },
        {
          question: "Can I have multiple Trusts?",
          answer: "Yes, as long as those trusts do not touch on the same subject matter.",
        },
        {
          question: "How do I set up a trust with Meristem?",
          answer:
            "Prospective clients should fill the questionnaire to help us evaluate their objectives after which a trust officer will reach out for further engagement.",
        },
      ],
    },
    {
      category: "Estate Planning",
      items: [
        {
          question: "What is the process of transferring assets to beneficiaries?",
          answer: "Through a will, a deed of gift or a trust.",
        },
        {
          question: "Who can be my beneficiaries?",
          answer: "Anyone you choose to give part of your assets to e.g., children, spouse, siblings, friends.",
        },
      ],
    },
    {
      category: "MAPP",
      items: [
        {
          question: "What kind of assets are important to track on MAPP?",
          answer: "Everything of value can be monitored and tracked using MAPP by Meristem.",
        },
        {
          question: "Why should I use MAPP by Meristem when I already have an Estate Plan?",
          answer:
            "MAPP by Meristem gives you the opportunity to view all your assets, no matter the type and wherever they are. It also gives your beneficiary an idea of what your assets are, and where they may be found. This is relevant for the purpose of processing Letters of Administration for example.",
        },
      ],
    },
    {
      category: "Simple Will",
      items: [
        {
          question: "Is there a benchmark for how much assets you need to have before you can create a Simple Will?",
          answer:
            "There is no benchmark for the assets. Any bank account, Retirement Savings Account (RSA), and CSCS account is acceptable regardless of the amount in it.",
        },
        {
          question: "Wills writing usually require a third-party witness, who can be my witness?",
          answer:
            "The Witness should be with you to fill their details on the form before submission. Please note that the beneficiaries or executors cannot be a witness.",
        },
        {
          question: "Can a beneficiary also be an executor?",
          answer: "Yes.",
        },
        {
          question: "Would anyone find out what I have documented in my Will?",
          answer: "No, a Will is a confidential document.",
        },
      ],
    },
  ],
};

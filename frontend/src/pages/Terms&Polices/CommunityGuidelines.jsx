import React from "react";

function CommunityGuidelines() {
  return (
    <div className="container relative flex min-h-screen w-full flex-col items-start justify-start">
      <div className="mt-4 flex w-full items-center justify-between border-b border-black p-2  text-xl">
        <h2 className="text-left text-lg font-bold">Community Guidelines</h2>
      </div>

      <article className="">
        <ul className="flex w-full flex-col items-start justify-start gap-5 p-4 text-justify text-base md:w-3/4">
          <li>
            <h3 className="w-full py-2 text-md font-semibold capitalize">
              NobStash Community Guidelines
            </h3>
            <p>
             We want our community to continue to be an authentic and safe place for inspiration and 
             expression. Post only your own photos and videos and always follow the law. Respect everyone
              on the website, don’t spam people or post nudity. We want to foster a positive, diverse 
              community. We remove content that contains credible threats or hate speech, content that 
              targets private individuals to degrade or shame them, personal information meant to 
              blackmail or harass someone, and repeated unwanted messages. We do generally allow 
              conversation, and friendly environment in the website, in the community
            </p>
            <p>
            It's never OK to encourage violence or attack anyone based on their race, ethnicity, national
             origin, sex, gender, gender identity, sexual orientation, religious affiliation, disabilities,
              or diseases. Always treat others with respect and civility, even if you disagree. The discussions on the 
            communities are meant to stimulate conversation, not to create contention. Never use derogatory
             comments, ridicule, excessive sarcasm, or innuendo. If you disagree, do so with civility, and
              let others have their say, just as you have yours.
            </p>
            <p>
            All defamatory, abusive, profane, threatening, offensive, or illegal materials or language 
            are prohibited. Serious threats of harm to public and personal safety aren't allowed. This includes specific 
            threats of physical harm as well as threats of theft, vandalism, and other financial harm. 
            We carefully review reports of threats and consider many things when determining whether 
            a threat is credible. People who won’t follow the community guidelines, their accounts will 
            be reported and will no 
            longer be in the position to access the features of the website.
            </p>
          </li>
          
        </ul>
      </article>
    </div>
  );
}

export default CommunityGuidelines;

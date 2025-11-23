import { Button } from "@/components/ui/button";

const Notice = () => (
  <div className="container hidden max-h-full border-l border-gray-300 shadow-md flex-col md:flex md:w-2/6">
    <h2 className="mx-auto mt-10 text-center text-2xl font-bold">
      Ownly Sustainables
    </h2>
    <p className="mx-auto mt-5 text-center italic text-gray-500">
      "Calling all eco-conscious brands! Join our marketplace dedicated to
      sustainable products and amplify your impact. Partner with us to showcase
      your environmentally friendly offerings to a community passionate about
      making a difference. Let's shape a greener future together, join our
      platform and connect with mindful consumers ready to support sustainable
      choices!"
    </p>

    <div className="mt-10 flex flex-col items-center justify-center">
      <span className="text-center text-sm text-gray-500">
        Share your product catalogue at
      </span>

      <Button variant="link">
        <a
          href="mailto:
			ownlysustainables@nobstash.com"
          className="text-base font-bold text-primary"
        >
          ownlysustainables@nobstash.com
        </a>
      </Button>
    </div>
  </div>
);

export default Notice;

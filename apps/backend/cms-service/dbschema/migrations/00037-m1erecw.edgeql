CREATE MIGRATION m1erecw5bgpurdtsxl44dtamwjolpkbbxuedwrbfwfx6amsmskrdza
    ONTO m1yz7xk4izqvfij5ygkgcbhpuxeyy72mxxl5bc4rws6hj4ktvt5qea
{
  ALTER TYPE default::Content EXTENDING base::SoftDeleteble LAST;
};

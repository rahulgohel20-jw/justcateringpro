import React, { useState, useEffect } from "react";
import {
  Addcontactcategory,
  EditContactCategory,
  GetAllContactType,
  Translateapi,
} from "@/services/apiServices";
import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FormattedMessage, useIntl } from "react-intl";
import { extractTranslations } from "@/utils/langConfig";
import MultiLangInputBox from "../../../components/form-inputs/MultiLangInputbox";

// Auto-translate English name into Gujarati / Hindi (debounced).
// Lives in its own component so hooks are not called inside Formik's render prop.
const AutoTranslate = () => {
  const { values, setFieldValue } = useFormikContext();

  useEffect(() => {
    if (!values.nameEnglish?.trim()) return;

    const timer = setTimeout(() => {
      Translateapi(values.nameEnglish)
        .then((res) => {
          const { regional, hindi } = extractTranslations(res.data);
          setFieldValue("nameGujarati", regional);
          setFieldValue("nameHindi", hindi);
        })
        .catch((err) => console.error("Translation error:", err));
    }, 500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.nameEnglish]);

  return null;
};

const AddContactCategory = ({
  isOpen,
  onClose,
  contactCategory,
  refreshData,
  labourOnly = false,
  excludeCustomerType = false,
}) => {
  const initialFormState = {
    nameEnglish: "",
    nameGujarati: "",
    nameHindi: "",
    sequence: "",
    contcatTypeId: "",
  };

  const intl = useIntl();
  const [contactTypes, setContactTypes] = useState([]);
  const Id = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    if (!isOpen) return;
    if (Id) {
      GetAllContactType(1)
        .then((res) => {
          let allTypes = res?.data?.data?.["Contact Type Details"] || [];
          if (labourOnly) {
            allTypes = allTypes.filter((type) => type.nameEnglish === "Labour");
          }
          setContactTypes(allTypes);
        })
        .catch((err) => console.error(err));
    }
  }, [Id, labourOnly, isOpen]);

  const validationSchema = Yup.object().shape({
    nameEnglish: Yup.string().required("Name is required"),
    contcatTypeId: Yup.string().required("Contact Type is required"),
  });

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      if (!Id) {
        Swal.fire("Error", "User data not found", "error");
        return;
      }

      const matchedType = contactTypes.find(
        (t) => t.nameEnglish === values.contcatTypeId,
      );

      const payload = {
        ...values,
        userId: Id,
        contcatTypeId: matchedType?.id ?? values.contcatTypeId,
      };

      const res = contactCategory
        ? await EditContactCategory(contactCategory.contactid, payload)
        : await Addcontactcategory(payload);

      const apiMsg = res?.data?.msg || res?.data?.message;

      if (res?.data?.success === true) {
        Swal.fire({
          icon: "success",
          title: contactCategory ? "Updated!" : "Saved!",
          text: apiMsg || "Saved successfully.",
        });
        refreshData();
        onClose();
        resetForm();
      } else {
        // e.g. "Contact Category with the name 'party customer ' already exists."
        Swal.fire({
          icon: "error",
          title: "Error",
          text: apiMsg || "Something went wrong.",
        });
      }
    } catch (error) {
      console.error("Error saving category:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error?.response?.data?.msg ||
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Early return AFTER all hooks (fixes hooks-order problem)
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-5xl p-6 relative overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {contactCategory ? (
              <FormattedMessage
                id="USER.MASTER.EDIT_CONTACT_CATEGORY"
                defaultMessage="Edit Category"
              />
            ) : (
              <FormattedMessage
                id="USER.MASTER.NEW_CONTACT_CATEGORY"
                defaultMessage="Createss New Category"
              />
            )}
          </h2>
          <button
            onClick={() => onClose(false)}
            className="text-2xl text-gray-600"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <Formik
          initialValues={
            contactCategory
              ? {
                nameEnglish: contactCategory.contact_name || "",
                nameGujarati: contactCategory.nameGujarati || "",
                nameHindi: contactCategory.nameHindi || "",
                sequence:
                  contactCategory.sequence === "-"
                    ? ""
                    : contactCategory.sequence || "",
                contcatTypeId: contactCategory.contcatTypeId || "",
              }
              : initialFormState
          }
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, values, setFieldValue, errors, touched }) => {
            const formData = {
              nameEnglish: values.nameEnglish,
              nameGujarati: values.nameGujarati,
              nameHindi: values.nameHindi,
            };

            const setFormData = (updated) => {
              Object.entries(updated).forEach(([key, val]) => {
                setFieldValue(key, val);
              });
            };

            return (
              <Form>
                <AutoTranslate />

                <div className="grid grid-cols-1 gap-4">
                  <MultiLangInputBox
                    label={intl.formatMessage({
                      id: "COMMON.NAME",
                      defaultMessage: "Name",
                    })}
                    formData={formData}
                    setFormData={setFormData}
                    error={touched.nameEnglish && errors.nameEnglish}
                    cols={3}
                    keys={{
                      english: "nameEnglish",
                      regional: "nameGujarati",
                      hindi: "nameHindi",
                    }}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Contact Type Dropdown */}
                    <div className="flex flex-col">
                      <label className="block text-gray-600 mb-1">
                        <FormattedMessage
                          id="USER.MASTER.CONTACT_TYPE"
                          defaultMessage="Types"
                        />
                        <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as="select"
                        name="contcatTypeId"
                        className="border border-gray-300 rounded-lg p-2 w-full"
                      >
                        <option value="">
                          {intl.formatMessage({
                            id: "USER.MASTER.SELECT_CONTACT_TYPE",
                            defaultMessage: "-- Select Contact Type --",
                          })}
                        </option>
                        {contactTypes
                          .filter((type) => type.isActive)
                          .map((type) => (
                            <option key={type.id} value={type.nameEnglish}>
                              {type.nameEnglish || "Unnamed"}
                            </option>
                          ))}
                      </Field>
                      <ErrorMessage
                        name="contcatTypeId"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    {/* Sequence */}
                    <InputWithFormik
                      label={
                        <FormattedMessage
                          id="USER.MASTER.PRIORITY"
                          defaultMessage="Sequence"
                        />
                      }
                      name="sequence"
                      type="tel"
                      placeholder={intl.formatMessage({
                        id: "USER.MASTER.PRIORITY",
                        defaultMessage: "sequence",
                      })}
                      required={false}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex w-full justify-end mt-6 gap-3">
                  <button
                    type="button"
                    onClick={() => onClose(false)}
                    className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100"
                  >
                    <FormattedMessage
                      id="COMMON.CANCEL"
                      defaultMessage="Cancel"
                    />
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-primary text-white px-5 py-2 rounded-lg hover:bg-primary/90 transition"
                  >
                    {contactCategory ? (
                      <FormattedMessage
                        id="COMMON.UPDATE"
                        defaultMessage="Update"
                      />
                    ) : (
                      <FormattedMessage
                        id="COMMON.SAVE"
                        defaultMessage="Save"
                      />
                    )}
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

const InputWithFormik = ({
  label,
  name,
  type = "text",
  placeholder,
  required = true,
}) => (
  <div className="flex flex-col">
    <label className="block text-gray-600 mb-1">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    <Field
      type={type}
      name={name}
      placeholder={placeholder}
      className="border border-gray-300 rounded-lg p-2 w-full"
    />
    {required && (
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-500 text-sm mt-1"
      />
    )}
  </div>
);

export default AddContactCategory;
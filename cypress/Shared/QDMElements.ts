import { TestCasesPage } from './TestCasesPage'
import { Utilities } from './Utilities'

export class QDMElements {
    public static addElement(elementCategory: string, elementTitle: string): void {
        switch (elementCategory.valueOf().toString().toLowerCase()) {
            case 'encounter': {
                cy.get(TestCasesPage.EncounterElementTab).click()
                cy.get('[data-testid="data-type-Encounter, ' + elementTitle + '"]').click()

                break
            }

            case 'laboratory': {
                cy.get(TestCasesPage.laboratoryElement).click()
                cy.get('[data-testid="data-type-Laboratory Test, ' + elementTitle + '"]').click()

                break
            }

            case 'physicalexam': {
                cy.get('[data-testid=elements-tab-physical_exam]').click()
                cy.get('[data-testid="data-type-Physical Exam, ' + elementTitle + '"]').click()

                break
            }

            case 'patientcharacteristic': {
                cy.get('[data-testid=elements-tab-patient_characteristic]').click()
                cy.get('[data-testid="data-type-Patient Characteristic ' + elementTitle + '"]').click()

                break
            }

            case 'condition': {
                cy.get(TestCasesPage.ConditionElementTab).click()
                cy.get('[data-testid="data-type-' + elementTitle + '"]').click()

                break
            }

            case 'procedure': {
                cy.get('[data-testid=elements-tab-procedure]').click()
                cy.get('[data-testid="data-type-Procedure, ' + elementTitle + '"]').click()

                break
            }

            case 'diagnosis': {
                cy.get('[data-testid=elements-tab-condition]').click()
                cy.get('[data-testid="data-type-' + elementTitle + '"]').click()

                break
            }

            case 'medication': {
                cy.get('[data-testid=elements-tab-medication]').click()
                cy.get('[data-testid="data-type-Medication, ' + elementTitle + '"]').click()

                break
            }
        }
    }

    public static addTimingLocationPeriodDateTime(startDateAndTime?: string, endDateAndTime?: string): void {
        if (startDateAndTime) {
            cy.get(TestCasesPage.locationPeriodStartDate).type(startDateAndTime)
        }
        if (endDateAndTime) {
            cy.get(TestCasesPage.locationPeriodEndDate).type(endDateAndTime)
        }
    }

    public static addTimingRelevantPeriodDateTime(startDateAndTime: string, endDateAndTime?: string): void {
        cy.get(TestCasesPage.relevantPeriodStartDate).type(startDateAndTime)

        if (endDateAndTime) {
            cy.get(TestCasesPage.relevantPeriodEndDate).type(endDateAndTime)
        }
    }

    public static addTimingPrevalencePeriodDateTime(startDateAndTime: string, endDateAndTime?: string): void {
        cy.get(TestCasesPage.prevalencePeriodStartDate).type(startDateAndTime)
        if (endDateAndTime != null) {
            cy.get(TestCasesPage.prevalencePeriodEndDate).type(endDateAndTime)
        }
    }

    // Fallback URI prefixes (or alternate names) for code systems whose data-testid may have changed
    private static readonly codeSystemFallbacks: Record<string, string | string[]> = {
        SNOMEDCT: 'http://snomed',
        ICD10CM: 'http://hl7.org/fhir/sid/icd-10-cm',
        ICD10PCS: 'http://www.cms.gov/Medicare/Coding/ICD10',
        HCPCS: 'http://www.cms.gov/Medicare/Coding/HCPCSReleaseCodeSets',
        CDCREC: ['CDCREC', 'urn:oid:2.16.840.1.113883.6.238', '2.16.840.1.113883.6.238'],
        SOP: ['SOPT', 'https://nahdo.org/sopt'],
        SOPT: ['SOP', 'https://nahdo.org/sopt'],
        LOINC: ['LOINC', 'http://loinc.org'],
        RxNORM: 'RXNORM',
        RXNORM: ['RxNORM', 'http://www.nlm.nih.gov/research/umls/rxnorm'],
        rxnorm: 'http://www.nlm.nih.gov/research/umls/rxnorm'
    }

    public static addCode(codeSystem: string, code: string): void {
        cy.get(TestCasesPage.ExpandedOSSDetailCardTabCodes).scrollIntoView()
        Utilities.waitForElementVisible(TestCasesPage.ExpandedOSSDetailCardTabCodes, 120000)
        cy.get(TestCasesPage.ExpandedOSSDetailCardTabCodes).click()
        cy.get(TestCasesPage.codeSystemSelector).click()
        this.selectCodeSystemOption(codeSystem)

        cy.get(TestCasesPage.codeSelector).click()
        cy.get('[data-testid="code-option-' + code + '"]').click()
        cy.get('[data-testid="add-code-concept-button"]').click()
    }

    public static enterAttribute(attribute: string, type: string): void {
        cy.get(TestCasesPage.ExpandedOSSDetailCardTabAttributes).click()

        cy.get(TestCasesPage.selectAttributeDropdown).click()
        cy.get('[data-testid="option-' + attribute + '"]').click()

        cy.get(TestCasesPage.attributeType).click()
        cy.get('[data-testid="option-' + type + '"]').click()
    }

    public static enterQuantity(quantity: string, unit: string): void {
        cy.get(TestCasesPage.quantityValueInput).type(quantity)
        cy.get('[id="quantity-unit-input-quantity"]').type(unit)
    }

    public static addAttribute(): void {
        cy.get(TestCasesPage.addAttribute).click()
    }

    /**
     * Click a code-system option by data-testid, falling back to a URI-prefix match
     * if the exact testid isn't in the DOM.
     */
    public static selectCodeSystemOption(codeSystem: string): void {
        cy.get(this.codeSystemOptionSelector(codeSystem), { timeout: 60000 })
            .filter(':visible')
            .first()
            .click()
    }

    private static codeSystemOptionSelector(codeSystem: string): string {
        const exactSelector = '[data-testid="code-system-option-' + codeSystem + '"]'
        const legacySelector = '[data-testid="option-' + codeSystem + '"]'
        const fallbackPrefixes = this.codeSystemFallbacks[codeSystem]
        const fallbackSelector = (Array.isArray(fallbackPrefixes)
            ? fallbackPrefixes
            : fallbackPrefixes ? [fallbackPrefixes] : [])
            .flatMap((prefix) => [
                '[data-testid^="code-system-option-' + prefix + '"]',
                '[data-testid*="code-system-option-' + prefix + '"]',
                '[data-testid^="option-' + prefix + '"]',
                '[data-testid*="option-' + prefix + '"]',
            ])

        return [exactSelector, legacySelector, ...fallbackSelector].join(', ')
    }

    public static closeElement(): void {
        cy.get(TestCasesPage.ExpandedOSSDetailCard)
            .should('be.visible')
            .find(TestCasesPage.ExpandedOSSDetailCardClose)
            .should('have.length', 1)
            .scrollIntoView()
            .should('be.visible')
            .click()
        cy.get(TestCasesPage.ExpandedOSSDetailCard).should('not.exist')
    }
}
